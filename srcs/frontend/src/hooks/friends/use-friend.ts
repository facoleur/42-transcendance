"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { Friend } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useFriend(friendId: string): UseQueryResult<Friend> {
  return useQuery({
    queryKey: queryKeys.friends.detail(friendId),
    queryFn: () => friendQueries.detail(friendId),
  });
}

export default useFriend;
