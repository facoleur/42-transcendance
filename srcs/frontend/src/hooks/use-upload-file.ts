"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

type Options<TData> = {
  mutationFn: (file: File) => Promise<TData>;
  onSuccess?: (data: TData) => void;
  errorMessages?: Partial<Record<number | "default", string>>;
};

export function useUploadFile<TData>({
  mutationFn,
  onSuccess,
  errorMessages,
}: Options<TData>) {
  return useMutation({
    mutationFn,
    onSuccess,
    onError: async (error: Response) => {
      const msg = errorMessages?.[error.status] ?? errorMessages?.default;
      if (msg) toast.error(msg);
    },
  });
}
