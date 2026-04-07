"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useBlockUser(
  friendId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("friend.errors.block");

  return useMutationForm({
    mutationFn: () => friendQueries.blockFriend(friendId),
    onSuccess,
    invalidate: [queryKeys.friends.all()],
    errorMessages: {
      404: t("404"),
      403: t("403"),
    },
  });
}

export { useBlockUser };
