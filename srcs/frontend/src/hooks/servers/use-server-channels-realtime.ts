"use client";

import { useSocketEvent } from "@/hooks/use-socket-event";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";

export function useServerChannelsRealtime(serverId: string) {
  const queryClient = useQueryClient();

  const invalidate = (payload: unknown) => {
    const { serverId: eventServerId } = payload as { serverId: string };
    if (eventServerId === serverId)
      queryClient.invalidateQueries({ queryKey: queryKeys.channels.byServer(serverId) });
  };

  useSocketEvent("channel:created", invalidate);
  useSocketEvent("channel:updated", invalidate);
  useSocketEvent("channel:deleted", invalidate);
}
