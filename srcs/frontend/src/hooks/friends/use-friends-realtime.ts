"use client";

import { useSocketStore } from "@/lib/socket-store";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useFriendsRealtime() {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubRequests = socket.on("friend:requests", () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.friends.pendingSent(),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.friends.pendingReceived(),
      });
    });

    const unsubUpdated = socket.on("friend:updated", () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.all() });
    });

    return () => {
      unsubRequests();
      unsubUpdated();
    };
  }, [socket, queryClient]);
}
