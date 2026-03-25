"use client";

import { useAuth } from "@/lib/auth-context";
import { userQueries } from "@/services/queries/users";
import { useMutation } from "@tanstack/react-query";

export function useUploadAvatar() {
  const { refetchUser } = useAuth();

  return useMutation({
    mutationFn: (file: File) => userQueries.uploadAvatar(file),
    onSuccess: () => refetchUser(),
  });
}
