"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";

function useKickMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    onSuccess,
    mutationFn: (targetUserId: string) =>
      serverQueries.kick(serverId, targetUserId),
    invalidate: [queryKeys.servers.members(serverId)],
    errorMessages: { 403: "You don't have permission to kick members." },
  });
}

export default useKickMember;
