"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";

export function useUnblockUser(
  userId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    mutationFn: () => friendQueries.unblockFriend(userId),
    onSuccess,
    invalidate: [queryKeys.blocks.all()],
    errorMessages: {
      404: "User not found.",
      403: "You cannot unblock this user.",
    },
  });
}
