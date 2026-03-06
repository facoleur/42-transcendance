"use client";

import { useAuth } from "@/lib/auth-context";
import { useEffect } from "react";

export function useRequireAuth() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      window.location.href = "/api/auth/login";
    }
  }, [isLoading, user]);

  return { user, isLoading };
}
