"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useSendFriendRequest({ onSuccess }: { onSuccess?: () => void } = {}) {
  return useMutationForm({
    mutationFn: (username: string) => friendQueries.sendRequest(username),
    onSuccess,
    invalidate: [queryKeys.friends.pendingSent()],
    errorMessages: {
      404: "User not found.",
      409: "You have already sent a friend request to this user.",
      403: "You cannot send a friend request to this user.",
    },
  });
}

export { useSendFriendRequest };
