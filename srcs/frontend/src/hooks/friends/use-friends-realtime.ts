"use client";

import { useSocketEvent } from "@/hooks/use-socket-event";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";

export function useFriendsRealtime() {
  const queryClient = useQueryClient();

  useSocketEvent("friend:requests", () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.friends.pendingSent() });
    queryClient.invalidateQueries({ queryKey: queryKeys.friends.pendingReceived() });
  });

  useSocketEvent("friend:updated", () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.friends.all() });
  });
}
