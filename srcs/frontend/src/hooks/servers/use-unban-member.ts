"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useUnbanMember(serverId: string) {
  const t = useTranslations("server.errors.unban");

  return useMutationForm({
    mutationFn: (targetUserId: string) =>
      serverQueries.unban(serverId, targetUserId),
    invalidate: [queryKeys.servers.bans(serverId)],
    errorMessages: { 403: t("403") },
  });
}

export default useUnbanMember;
