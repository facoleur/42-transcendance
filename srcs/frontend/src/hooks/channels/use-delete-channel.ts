"use client";

import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useDeleteChannel(serverId: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (channelId: string) => channelQueries.delete(channelId),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.channels.byServer(serverId),
      });
    },
  });

  return { mutate, isPending };
}

export default useDeleteChannel;
