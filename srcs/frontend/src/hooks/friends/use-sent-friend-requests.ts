"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendRequest } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useSentFriendRequests(): UseQueryResult<FriendRequest[]> {
  const query = useQuery({
    queryKey: queryKeys.friends.pendingSent(),
    queryFn: () => friendQueries.listSentRequests(),
  });

  console.log("Sent friend requests:", query.data);

  return query;
}

export { useSentFriendRequests };
