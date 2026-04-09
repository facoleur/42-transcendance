import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, act, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Message } from "@/types/messages";

vi.mock("@/services/queries/messages");
vi.mock("@/services/queries/channels");

import { messageQueries } from "@/services/queries/messages";
import { channelQueries } from "@/services/queries/channels";
import { useSocketStore } from "@/stores/socket-store";
import { useMessages } from "@/hooks/messages/use-messages";

const mockMessageQueries = vi.mocked(messageQueries);
const mockChannelQueries = vi.mocked(channelQueries);

function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

function makeMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: "msg-1",
    text: "Hello",
    userId: "user-1",
    channelId: "ch-1",
    createdAt: new Date().toISOString(),
    user: {
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
      avatar: null,
      bio: null,
    },
    ...overrides,
  };
}

function fireSocketEvent(event: string, payload: unknown) {
  const listeners = useSocketStore.getState().listeners.get(event);
  listeners?.forEach((h) => h(payload));
}

beforeEach(() => {
  vi.clearAllMocks();
  // Reset socket store listeners between tests
  useSocketStore.setState({ listeners: new Map(), presences: new Map() });
  mockMessageQueries.byChannel = vi.fn().mockResolvedValue([]);
  mockChannelQueries.sendMessage = vi.fn().mockResolvedValue(undefined);
});

describe("useMessages", () => {
  describe("initial data", () => {
    it("returns an empty array while loading", async () => {
      // Keep the query in pending state
      mockMessageQueries.byChannel = vi.fn(
        () => new Promise(() => {}), // never resolves
      );

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      expect(result.current.messages).toEqual([]);
    });

    it("returns isLoading=true while the query is in flight", async () => {
      mockMessageQueries.byChannel = vi.fn(() => new Promise(() => {}));

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
    });

    it("returns messages after the query resolves", async () => {
      const messages = [makeMessage({ id: "msg-1" }), makeMessage({ id: "msg-2" })];
      mockMessageQueries.byChannel = vi.fn().mockResolvedValue(messages);

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await waitFor(() =>
        expect(result.current.messages).toHaveLength(2),
      );
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("real-time updates via socket", () => {
    it("appends a new message when the socket fires message:created for this channel", async () => {
      const initial = [makeMessage({ id: "msg-1", channelId: "ch-1" })];
      mockMessageQueries.byChannel = vi.fn().mockResolvedValue(initial);

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await waitFor(() => expect(result.current.messages).toHaveLength(1));

      const newMsg = makeMessage({ id: "msg-2", channelId: "ch-1", text: "World" });
      act(() => {
        fireSocketEvent("message:created", newMsg);
      });

      await waitFor(() =>
        expect(result.current.messages).toHaveLength(2),
      );
      expect(result.current.messages[1].text).toBe("World");
    });

    it("ignores messages belonging to a different channel", async () => {
      mockMessageQueries.byChannel = vi.fn().mockResolvedValue([]);

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      const otherChannelMsg = makeMessage({ id: "msg-X", channelId: "ch-99" });
      act(() => {
        fireSocketEvent("message:created", otherChannelMsg);
      });

      // messages remain empty — the event was for a different channel
      expect(result.current.messages).toHaveLength(0);
    });

    it("does not duplicate a message whose id is already in the cache", async () => {
      const existing = makeMessage({ id: "msg-1", channelId: "ch-1" });
      mockMessageQueries.byChannel = vi.fn().mockResolvedValue([existing]);

      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await waitFor(() => expect(result.current.messages).toHaveLength(1));

      act(() => {
        fireSocketEvent("message:created", existing); // same id
      });

      // still only 1 message
      expect(result.current.messages).toHaveLength(1);
    });

    it("registers a listener for message:created on mount", async () => {
      renderHook(() => useMessages("ch-1"), { wrapper: makeWrapper() });

      await waitFor(() =>
        expect(
          useSocketStore.getState().listeners.has("message:created"),
        ).toBe(true),
      );
    });

    it("removes the listener when the hook unmounts", async () => {
      const { unmount } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await waitFor(() =>
        expect(
          useSocketStore.getState().listeners.get("message:created")?.size,
        ).toBe(1),
      );

      unmount();

      expect(
        useSocketStore.getState().listeners.get("message:created")?.size,
      ).toBe(0);
    });
  });

  describe("sendMessage", () => {
    it("exposes a sendMessage function", async () => {
      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      expect(typeof result.current.sendMessage).toBe("function");
    });

    it("calls channelQueries.sendMessage with channelId and content", async () => {
      const { result } = renderHook(() => useMessages("ch-1"), {
        wrapper: makeWrapper(),
      });

      await act(async () => {
        result.current.sendMessage("hi there");
      });

      await waitFor(() =>
        expect(mockChannelQueries.sendMessage).toHaveBeenCalledWith("ch-1", "hi there"),
      );
    });
  });
});
