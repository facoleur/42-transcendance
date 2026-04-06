"use client";

import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";

export function useRequireAuth(): {
  user: ReturnType<typeof useAuth>["user"];
  isLoading: boolean;
} {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      window.location.href = "/api/auth/login";
    }
  }, [isLoading, user]);

  return { user, isLoading };
}
