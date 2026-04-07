"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { memberQueries } from "@/services/queries/members";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function usePromoteMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("server.errors.promote");

  return useMutationForm({
    onSuccess,
    mutationFn: (targetUserId: string) =>
      memberQueries.promote(serverId, targetUserId),
    invalidate: [queryKeys.servers.members(serverId)],
    errorMessages: { 403: t("403") },
  });
}

export default usePromoteMember;
