import { emitToRoom } from "../emit";
import { SOCKET_EVENTS } from "../events";

export const friendService = {
  async onFriendRequestUpdated(message: string) {
    const { userId } = JSON.parse(message);
    emitToRoom(`user:${userId}`, SOCKET_EVENTS.FRIEND_REQUESTS, {});
  },

  async onFriendUpdated(message: string) {
    const { userId } = JSON.parse(message);
    emitToRoom(`user:${userId}`, SOCKET_EVENTS.FRIEND_UPDATED, {});
  },
};
