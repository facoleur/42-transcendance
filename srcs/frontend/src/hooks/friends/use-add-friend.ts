"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useSendFriendRequest({ onSuccess }: { onSuccess?: () => void } = {}) {
  return useMutationForm({
    mutationFn: (username: string) => friendQueries.sendRequest(username),
    onSuccess,
    invalidate: [queryKeys.friends.pendingSent()],
  });
}

export { useSendFriendRequest };
