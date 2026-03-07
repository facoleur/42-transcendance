import { api } from "@/services/api-client";
import { Friend, FriendRequest } from "@/types/friend";

export const friendQueries = {
  list: () => api.get<Friend[]>(`/friends/`),
  pendingRequests: () => api.get<FriendRequest[]>(`/pendingRequests/`),
  sendRequest: (friendId: string) =>
    api.post<void>(
      `/requests`,
      {},
      { headers: { "Content-Type": "application/json" } },
    ),
};
