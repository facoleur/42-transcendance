"use client";

import { channelQueries } from "@/services/queries/channels";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useCreateChannel(serverId: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (data: {
      name: string;
      type: "text" | "voice";
      serverId: string;
    }) => channelQueries.create(data),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.channels.byServer(serverId),
      });
    },
  });

  return { mutate, isPending };
}

export default useCreateChannel;
