"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";

function useBanMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    mutationFn: (targetUserId: string) =>
      serverQueries.ban(serverId, targetUserId),
    onSuccess,
    invalidate: [queryKeys.servers.members(serverId), queryKeys.servers.bans(serverId)],
    errorMessages: { 403: "You don't have permission to ban members." },
  });
}

export default useBanMember;
