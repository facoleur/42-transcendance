"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useRenameServer(serverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => serverQueries.rename(serverId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.all() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.servers.detail(serverId),
      });
    },
  });
}

export default useRenameServer;
