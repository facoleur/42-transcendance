"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";

function useUnbanMember(serverId: string) {
  return useMutationForm({
    mutationFn: (targetUserId: string) =>
      serverQueries.unban(serverId, targetUserId),
    invalidate: [queryKeys.servers.bans(serverId)],
    errorMessages: { 403: "You don't have permission to unban members." },
  });
}

export default useUnbanMember;
