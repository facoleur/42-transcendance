"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendProfile } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useFriend(friendId: string): UseQueryResult<FriendProfile> {
  return useQuery({
    queryKey: queryKeys.friends.detail(friendId),
    queryFn: () => friendQueries.detail(friendId),
    enabled: !!friendId,
  });
}

export default useFriend;
