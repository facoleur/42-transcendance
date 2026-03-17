"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useRejectFriendRequest({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  return useMutationForm({
    mutationFn: (requestId: string) => friendQueries.deleteRequest(requestId),
    onSuccess,
    invalidate: [queryKeys.friends.pendingReceived()],
  });
}

export { useRejectFriendRequest };
