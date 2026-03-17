"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

function useBlockUser(
  friendId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    mutationFn: () => friendQueries.blockFriend(friendId),
    onSuccess,
    invalidate: [queryKeys.friends.all()],
  });
}

export { useBlockUser };
