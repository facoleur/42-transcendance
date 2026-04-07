"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useRemoveFriend(
  friendId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("friend.errors.remove");

  return useMutationForm({
    mutationFn: () => friendQueries.removeFriend(friendId),
    onSuccess,
    invalidate: [queryKeys.friends.all()],
    errorMessages: {
      404: t("404"),
      403: t("403"),
    },
  });
}

export { useRemoveFriend };
