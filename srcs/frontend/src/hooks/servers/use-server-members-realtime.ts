"use client";

import { useSocketStore } from "@/lib/socket-store";
import { queryKeys } from "@/services/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function useServerMembersRealtime(serverId: string) {
  const socket = useSocketStore.getState();
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidateMembers = (payload: unknown) => {
      const { serverId: eventServerId } = payload as { serverId: string };
      if (eventServerId === serverId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.servers.members(serverId),
        });
      }
    };

    const invalidateBans = (payload: unknown) => {
      const { serverId: eventServerId } = payload as { serverId: string };
      if (eventServerId === serverId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.servers.bans(serverId),
        });
      }
    };

    const unsubJoined = socket.on("member:joined", invalidateMembers);
    const unsubLeft = socket.on("member:left", invalidateMembers);
    const unsubBanned = socket.on("member:banned", invalidateBans);
    const unsubPromoted = socket.on("member:promoted", invalidateMembers);

    return () => {
      unsubJoined();
      unsubLeft();
      unsubBanned();
      unsubPromoted();
    };
  }, [socket, queryClient, serverId]);
}
