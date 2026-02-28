"use client";

import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { Friend } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useFriends(): UseQueryResult<Friend[]> {
  const query = useQuery({
    queryKey: queryKeys.friends.all(),
    queryFn: () => friendQueries.list(),
  });

  console.log("friends", query.data);

  return query;
}

export default useFriends;
