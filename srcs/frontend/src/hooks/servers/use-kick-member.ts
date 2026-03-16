"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useKickMember(serverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetUserId: string) => serverQueries.kick(serverId, targetUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.members(serverId) });
    },
  });
}

export default useKickMember;
