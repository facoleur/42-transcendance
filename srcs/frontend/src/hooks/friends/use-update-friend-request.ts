"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useUpdateFriendRequest({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  return useMutationForm({
    mutationFn: ({
      targetUserId,
      status,
    }: {
      targetUserId: string;
      status: "accept" | "reject" | "cancel";
    }) => friendQueries.updateRequest(targetUserId, status),
    onSuccess,
    invalidate: [queryKeys.friends.all(), queryKeys.dms.all()],
  });
}

export { useUpdateFriendRequest };
