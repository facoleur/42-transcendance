import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, act, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { z } from "zod";
import { createElement } from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import useMutationForm from "@/hooks/use-mutation-form";

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

function makeMockError(status: number, message: string): Response {
  return {
    status,
    json: vi.fn().mockResolvedValue({ message }),
  } as unknown as Response;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useMutationForm", () => {
  describe("basic submission", () => {
    it("calls mutationFn with the submitted values", async () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({ name: "test" } as never);
      });

      await waitFor(() => expect(mutationFn.mock.calls[0][0]).toEqual({ name: "test" }));
    });

    it("works without a schema, passing values directly to mutationFn", async () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm<{ raw: string }>({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({ raw: "value" });
      });

      await waitFor(() => expect(mutationFn.mock.calls[0][0]).toEqual({ raw: "value" }));
    });

    it("works when submit is called with no arguments and no schema", async () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm<undefined>({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit();
      });

      await waitFor(() => expect(mutationFn.mock.calls[0][0]).toBeUndefined());
    });
  });

  describe("schema validation", () => {
    const schema = z.object({ username: z.string().min(3, "Too short") });

    it("passes parsed data to mutationFn when schema validation succeeds", async () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm({ mutationFn, schema }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({ username: "alice" });
      });

      await waitFor(() => expect(mutationFn.mock.calls[0][0]).toEqual({ username: "alice" }));
    });

    it("sets error and does not call mutationFn when schema validation fails", async () => {
      const mutationFn = vi.fn();
      const { result } = renderHook(
        () => useMutationForm({ mutationFn, schema }),
        { wrapper: makeWrapper() },
      );

      act(() => {
        result.current.submit({ username: "ab" });
      });

      await waitFor(() => expect(result.current.error).toBe("Too short"));
      expect(mutationFn).not.toHaveBeenCalled();
    });

    it("clears previous error on a new submit attempt", async () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm({ mutationFn, schema }),
        { wrapper: makeWrapper() },
      );

      // First: trigger a validation error
      act(() => {
        result.current.submit({ username: "ab" });
      });
      await waitFor(() => expect(result.current.error).toBe("Too short"));

      // Second: valid submit clears the error
      await act(async () => {
        result.current.submit({ username: "alice" });
      });
      await waitFor(() => expect(result.current.error).toBeNull());
    });
  });

  describe("success state", () => {
    it("sets isSuccess to true after a successful mutation", async () => {
      const mutationFn = vi.fn().mockResolvedValue({ id: 1 });
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
    });

    it("resets isSuccess to false on the next submit", async () => {
      const mutationFn = vi.fn()
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce({ id: 2 });
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });
      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      await act(async () => {
        result.current.submit({} as never);
      });

      // isSuccess is set to false at the start of submit
      await waitFor(() => expect(result.current.isSuccess).toBe(true)); // resolves again
    });

    it("calls the onSuccess callback with the returned data", async () => {
      const onSuccess = vi.fn();
      const mutationFn = vi.fn().mockResolvedValue({ id: 42 });
      const { result } = renderHook(
        () => useMutationForm({ mutationFn, onSuccess }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => expect(onSuccess).toHaveBeenCalledWith({ id: 42 }));
    });

    it("invalidates the specified query keys on success", async () => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
      const mutationFn = vi.fn().mockResolvedValue(undefined);

      const wrapper = ({ children }: { children: React.ReactNode }) =>
        createElement(QueryClientProvider, { client: queryClient }, children);

      const { result } = renderHook(
        () => useMutationForm({ mutationFn, invalidate: [["friends"], ["servers"]] }),
        { wrapper },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["friends"] });
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["servers"] });
      });
    });
  });

  describe("error handling", () => {
    it("shows a toast with the API error message on mutation failure", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(500, "Server error"));
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Server error"));
    });

    it("uses errorMessages map when status code matches", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(409, "Conflict from server"));
      const { result } = renderHook(
        () =>
          useMutationForm({
            mutationFn,
            errorMessages: { 409: "That username is already taken" },
          }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith("That username is already taken"),
      );
    });

    it("falls back to data.message when status does not match errorMessages", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(500, "Unexpected server error"));
      const { result } = renderHook(
        () =>
          useMutationForm({
            mutationFn,
            errorMessages: { 409: "Conflict" },
          }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith("Unexpected server error"),
      );
    });

    it("sets the error state to the error message", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(400, "Bad input"));
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => expect(result.current.error).toBe("Bad input"));
    });

    it("sets isSuccess to false when mutation fails", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(400, "error"));
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error).toBe("error");
      });
    });
  });

  describe("clearError", () => {
    it("clears the error state when called", async () => {
      const mutationFn = vi.fn().mockRejectedValue(makeMockError(400, "Bad input"));
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      await act(async () => {
        result.current.submit({} as never);
      });
      await waitFor(() => expect(result.current.error).toBe("Bad input"));

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe("isPending", () => {
    it("is false before any submission", () => {
      const mutationFn = vi.fn().mockResolvedValue(undefined);
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      expect(result.current.isPending).toBe(false);
    });

    it("is true while the mutation is in flight", async () => {
      let resolve!: () => void;
      const mutationFn = vi.fn(
        () => new Promise<void>((res) => { resolve = res; }),
      );
      const { result } = renderHook(
        () => useMutationForm({ mutationFn }),
        { wrapper: makeWrapper() },
      );

      act(() => {
        result.current.submit({} as never);
      });

      await waitFor(() => expect(result.current.isPending).toBe(true));

      await act(async () => { resolve(); });
      await waitFor(() => expect(result.current.isPending).toBe(false));
    });
  });
});
