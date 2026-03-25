"use client";

import { useAuth } from "@/lib/auth-context";
import { userQueries } from "@/services/queries/users";
import { useMutation } from "@tanstack/react-query";

export function useUpdateProfile() {
  const { refetchUser } = useAuth();

  return useMutation({
    mutationFn: (data: { bio?: string }) => userQueries.updateProfile(data),
    onSuccess: () => refetchUser(),
  });
}
