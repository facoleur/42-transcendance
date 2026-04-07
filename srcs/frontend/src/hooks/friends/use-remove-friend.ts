"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useRemoveFriend(
  friendId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    mutationFn: () => friendQueries.removeFriend(friendId),
    onSuccess,
    invalidate: [queryKeys.friends.all()],
    errorMessages: {
      404: "Friend not found.",
      403: "You cannot remove this user from your friends.",
    },
  });
}

export { useRemoveFriend };
