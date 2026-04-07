"use client";

import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ZodType } from "zod";

type Options<TInput, TData> = {
  schema?: ZodType<TInput>;
  mutationFn: (data: TInput) => Promise<TData>;
  onSuccess?: (data: TData) => void | Promise<void>;
  invalidate?: QueryKey[];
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
    onError: async (error: Response) => {
      setIsSuccess(false);
      const data = await error.json().catch(() => null);
      const msg =
        errorMessages?.[error.status] ??
        data?.message ??
        errorMessages?.default;
      if (msg) {
        toast.error(msg);
        setError(msg);
      }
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
