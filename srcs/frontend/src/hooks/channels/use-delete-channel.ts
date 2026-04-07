"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { useTranslations } from "next-intl";

function useDeleteChannel(
  channelId: string,
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  const t = useTranslations("channel.errors.delete");

  return useMutationForm({
    mutationFn: () => channelQueries.delete(channelId),
    onSuccess,
    invalidate: [queryKeys.channels.byServer(serverId)],
    errorMessages: { 403: t("403") },
  });
}

export default useDeleteChannel;
