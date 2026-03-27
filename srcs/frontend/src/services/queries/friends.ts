import { api } from "@/services/api-client";
import { Friend, FriendProfile, FriendRequest } from "@/types/friend";

export const friendQueries = {
  list: () => api.get<Friend[]>(`/users/me/friends`),
  detail: (friendId: string) =>
    api.get<FriendProfile>(`/users/me/friends/${friendId}`),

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
    api.post<void>(`/users/me/blocks`, { targetUserId: friendId }),
  listBlocks: () => api.get<Friend[]>(`/users/me/blocks`),
  unblockFriend: (targetUserId: string) =>
    api.delete<void>(`/users/me/blocks/${targetUserId}`),
};
