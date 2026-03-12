"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useSendFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (username: string) => friendQueries.sendRequest(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.pending() });
    },
  });
}

export { useSendFriendRequest };
