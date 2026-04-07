"use client";

import { useSocketStore } from "@/lib/socket-store";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useServerChannelsRealtime(serverId: string) {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidate = (payload: unknown) => {
      const { serverId: eventServerId } = payload as { serverId: string };
      if (eventServerId === serverId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.channels.byServer(serverId),
        });
      }
    };

    const unsubCreated = socket.on("channel:created", invalidate);
    const unsubDeleted = socket.on("channel:deleted", invalidate);

    return () => {
      unsubCreated();
      unsubDeleted();
    };
  }, [socket, queryClient, serverId]);
}
