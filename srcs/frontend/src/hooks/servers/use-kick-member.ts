"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useKickMember(
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("server.errors.kick");

  return useMutationForm({
    onSuccess,
    mutationFn: (targetUserId: string) =>
      serverQueries.kick(serverId, targetUserId),
    invalidate: [queryKeys.servers.members(serverId)],
    errorMessages: { 403: t("403") },
  });
}

export default useKickMember;
