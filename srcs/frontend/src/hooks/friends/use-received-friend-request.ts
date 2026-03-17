import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendRequest } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useReceivedFriendRequests(): UseQueryResult<FriendRequest[]> {
  const query = useQuery({
    queryKey: queryKeys.friends.pendingReceived(),
    queryFn: () => friendQueries.listReceivedRequests(),
  });

  console.log("Received friend requests:", query.data);

  return query;
}

export { useReceivedFriendRequests };
