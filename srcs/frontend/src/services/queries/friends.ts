import { api } from "@/services/api-client";
import { Friend, FriendRequest } from "@/types/friend";

export const friendQueries = {
  list: () => api.get<Friend[]>(`/users/me/friends`),
  pendingRequests: () => api.get<FriendRequest[]>(`/requests`),
  sendRequest: (friendId: string) =>
    api.post<void>(`/requests`, { receiverId: friendId }),
  acceptRequest: (requestId: string) =>
    api.patch<void>(`/requests/${requestId}`, { status: "accepted" }),
  deleteRequest: (requestId: string) =>
    api.delete<void>(`/requests/${requestId}`),
  removeFriend: (friendId: string) =>
    api.delete<void>(`/users/me/friends/${friendId}`),
  blockFriend: (friendId: string) =>
    api.delete<void>(`/users/me/friends/block/${friendId}`),
};
