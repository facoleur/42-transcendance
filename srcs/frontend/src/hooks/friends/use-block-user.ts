"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useBlockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (friendId: string) => friendQueries.blockFriend(friendId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.friends.all() });
    },
  });
}

export { useBlockUser };
