"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendRequest } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useSentFriendRequests(): UseQueryResult<FriendRequest[]> {
  return useQuery({
    queryKey: queryKeys.friends.pendingSent(),
    queryFn: () => friendQueries.listSentRequests(),
  });
}

export { useSentFriendRequests };
