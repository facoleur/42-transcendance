import { io } from "../server";

export const friendService = {
  async onFriendRequestUpdated(message: string) {
    const { userId } = JSON.parse(message);
    io.to(`user:${userId}`).emit("friend:requests", {});
  },

  async onFriendUpdated(message: string) {
    const { userId } = JSON.parse(message);
    io.to(`user:${userId}`).emit("friend:updated", {});
  },
};
