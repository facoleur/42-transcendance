"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useBanMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("server.errors.ban");

  return useMutationForm({
    mutationFn: (targetUserId: string) =>
      serverQueries.ban(serverId, targetUserId),
    onSuccess,
    invalidate: [queryKeys.servers.members(serverId), queryKeys.servers.bans(serverId)],
    errorMessages: { 403: t("403") },
  });
}

export default useBanMember;
