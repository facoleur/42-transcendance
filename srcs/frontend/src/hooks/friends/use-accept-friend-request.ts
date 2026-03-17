"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useAcceptFriendRequest({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  return useMutationForm({
    mutationFn: (requestId: string) => friendQueries.acceptRequest(requestId),
    onSuccess,
    invalidate: [queryKeys.friends.pendingReceived(), queryKeys.friends.all()],
  });
}

export { useAcceptFriendRequest };
