"use client";

import { useCallback, useState } from "react";
import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { ZodSchema } from "zod";

function statusMessage(status: number): string {
  if (status === 403) return "You don't have permission to do this.";
  if (status === 404) return "Resource not found.";
  if (status === 409) return "A conflict occurred (e.g. name already taken).";
  if (status >= 500) return "Server error. Please try again later.";
  return "Something went wrong.";
}

type Options<TInput, TData> = {
  schema?: ZodSchema<TInput>;
  mutationFn: (data: TInput) => Promise<TData>;
  onSuccess?: (data: TData) => void | Promise<void>;
  invalidate?: QueryKey[];
  /** Override error messages per HTTP status code, or "default" for everything else. */
  errorMessages?: Partial<Record<number | "default", string>>;
};

function useMutationForm<TInput, TData = unknown>({
  schema,
  mutationFn,
  onSuccess,
  invalidate,
  errorMessages,
}: Options<TInput, TData>) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn,
    onSuccess: (data) => {
      setIsSuccess(true);
      invalidate?.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: key as QueryKey }),
      );
      onSuccess?.(data);
    },
    onError: async (err) => {
      setIsSuccess(false);
      if (err instanceof Response) {
        try {
          const data = await err.json();
          if (data.message) {
            setError(data.message);
            return;
          }
        } catch {
          // fall through to status-based message
        }
        const msg =
          errorMessages?.[err.status] ??
          errorMessages?.["default"] ??
          statusMessage(err.status);
        setError(msg);
        return;
      }
      setError(
        errorMessages?.["default"] ??
          (err instanceof Error ? err.message : "Something went wrong."),
      );
    },
  });

  const submit = useCallback(
    (values?: TInput) => {
      setError(null);
      setIsSuccess(false);
      if (schema && values !== undefined) {
        const result = schema.safeParse(values);
        if (!result.success) {
          setError(result.error.issues[0].message);
          return;
        }
        mutate(result.data as TInput);
      } else {
        mutate(values as TInput);
      }
    },
    [schema, mutate],
  );

  const clearError = useCallback(() => setError(null), []);

  return { submit, isPending, error, isSuccess, clearError };
}

export default useMutationForm;
