"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useSendFriendRequest({ onSuccess }: { onSuccess?: () => void } = {}) {
  const t = useTranslations("friend.errors.sendRequest");

  return useMutationForm({
    mutationFn: (username: string) => friendQueries.sendRequest(username),
    onSuccess,
    invalidate: [queryKeys.friends.pendingSent(), queryKeys.dms.all()],
    errorMessages: {
      404: t("404"),
      409: t("409"),
      403: t("403"),
    },
  });
}

export { useSendFriendRequest };
