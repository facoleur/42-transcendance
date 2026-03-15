"use client";

import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useRenameChannel(serverId: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: ({ channelId, name }: { channelId: string; name: string }) =>
      channelQueries.rename(channelId, { name }),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.channels.byServer(serverId),
      });
    },
  });

  return { mutate, isPending };
}

export default useRenameChannel;
