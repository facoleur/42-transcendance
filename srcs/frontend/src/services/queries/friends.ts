import { api } from "@/services/api-client";
import { Friend, FriendRequest } from "@/types/friend";

export const friendQueries = {
  list: () => api.get<Friend[]>(`/users/me/friends`),
  // todo: add friend details
  detail: (friendId: string) => api.get<Friend>(`users/me/friends/${friendId}`),

  pendingRequests: () => api.get<FriendRequest[]>(`/requests`),
  sendRequest: (targetUsername: string) =>
    api.post<void>(`/users/me/friends`, { targetUsername }),

  listSentRequests: () => api.get<FriendRequest[]>(`/users/me/requestsSent`),
  listReceivedRequests: () =>
    api.get<FriendRequest[]>(`/users/me/requestsReceived`),

  updateRequest: (
    targetUserId: string,
    status: "reject" | "cancel" | "accept",
  ) =>
    api.patch<void>(`/users/me/friends`, {
      targetUserId,
      status,
    }),

  removeFriend: (friendId: string) =>
    api.delete<void>(`/users/me/friends/${friendId}`),
  blockFriend: (friendId: string) =>
    api.delete<void>(`/users/me/blocks/${friendId}`),
};
