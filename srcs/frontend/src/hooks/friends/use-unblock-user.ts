"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

export function useUnblockUser(
  userId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("friend.errors.unblock");

  return useMutationForm({
    mutationFn: () => friendQueries.unblockFriend(userId),
    onSuccess,
    invalidate: [queryKeys.blocks.all()],
    errorMessages: {
      404: t("404"),
      403: t("403"),
    },
  });
}
