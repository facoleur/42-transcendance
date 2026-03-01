"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendRequest } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useFriendRequests(): UseQueryResult<FriendRequest[]> {
  const query = useQuery({
    queryKey: queryKeys.friends.pending(),
    queryFn: () => friendQueries.pendingRequests(),
  });

  return query;
}

export default useFriendRequests;
