"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { Friend } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useFriend(friendId: string): UseQueryResult<Friend> {
  const query = useQuery({
    queryKey: queryKeys.friends.detail(friendId),
    queryFn: () => friendQueries.list(),
  });

  const friend = query.data?.find((f) => f.id === friendId);

  return {
    ...query,
    data: friend,
  };
}

export default useFriend;
