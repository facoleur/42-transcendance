"use client";

import { serverQueries } from "@/services/queries/servers";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUploadServerLogo(serverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => serverQueries.uploadLogo(serverId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.servers.joined() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.servers.detail(serverId),
      });
    },
  });
}
