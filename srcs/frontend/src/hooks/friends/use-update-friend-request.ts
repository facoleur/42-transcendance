"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useUpdateFriendRequest({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  const t = useTranslations("friend.errors.updateRequest");

  return useMutationForm({
    mutationFn: ({
      targetUserId,
      status,
    }: {
      targetUserId: string;
      status: "accept" | "reject" | "cancel";
    }) => friendQueries.updateRequest(targetUserId, status),
    onSuccess,
    invalidate: [queryKeys.friends.all(), queryKeys.dms.all()],
    errorMessages: {
      404: t("404"),
      403: t("403"),
    },
  });
}

export { useUpdateFriendRequest };
