import { friendQueries } from "@/services/queries/friends";
import { queryKeys } from "@/services/query-keys";
import { FriendRequest } from "@/types/friend";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

function useReceivedFriendRequests(): UseQueryResult<FriendRequest[]> {
  return useQuery({
    queryKey: queryKeys.friends.pendingReceived(),
    queryFn: () => friendQueries.listReceivedRequests(),
  });
}

export { useReceivedFriendRequests };
