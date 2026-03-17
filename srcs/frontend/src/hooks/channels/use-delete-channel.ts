"use client";

import useMutationForm from "@/hooks/use-mutation-form";
import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";

function useDeleteChannel(
  channelId: string,
  serverId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) {
  return useMutationForm({
    mutationFn: () => channelQueries.delete(channelId),
    onSuccess,
    invalidate: [queryKeys.channels.byServer(serverId)],
    errorMessages: { 403: "You don't have permission to delete this channel." },
  });
}

export default useDeleteChannel;
