"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useAcceptFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (requestId: string) => friendQueries.acceptRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.pending() });
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.all() });
    },
  });
}

export { useAcceptFriendRequest };
