"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { memberQueries } from "@/services/queries/members";
import { queryKeys } from "@/services/query-keys";

function usePromoteMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    onSuccess,
    mutationFn: (targetUserId: string) =>
      memberQueries.promote(serverId, targetUserId),
    invalidate: [queryKeys.servers.members(serverId)],
    errorMessages: { 403: "You don't have permission to promote members." },
  });
}

export default usePromoteMember;
