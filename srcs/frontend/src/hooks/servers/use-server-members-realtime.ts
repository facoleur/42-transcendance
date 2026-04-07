"use client";

import { useSocketEvent } from "@/hooks/use-socket-event";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";

export function useServerMembersRealtime(serverId: string) {
  const queryClient = useQueryClient();

  const invalidateMembers = (payload: unknown) => {
    const { serverId: eventServerId } = payload as { serverId: string };
    if (eventServerId === serverId)
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.members(serverId) });
  };

  const invalidateBans = (payload: unknown) => {
    const { serverId: eventServerId } = payload as { serverId: string };
    if (eventServerId === serverId)
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.bans(serverId) });
  };

  useSocketEvent("member:joined", invalidateMembers);
  useSocketEvent("member:left", invalidateMembers);
  useSocketEvent("member:promoted", invalidateMembers);
  useSocketEvent("member:banned", invalidateBans);
}
