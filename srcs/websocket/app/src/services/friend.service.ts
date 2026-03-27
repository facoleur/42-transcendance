import { io } from "../server";
import { websocketEventsEmittedTotal } from "../metrics";

export const friendService = {
  async onFriendRequestUpdated(message: string) {
    const { userId } = JSON.parse(message);
    websocketEventsEmittedTotal.inc({ event: "friend:requests" });
    io.to(`user:${userId}`).emit("friend:requests", {});
  },

  async onFriendUpdated(message: string) {
    const { userId } = JSON.parse(message);
    websocketEventsEmittedTotal.inc({ event: "friend:updated" });
    io.to(`user:${userId}`).emit("friend:updated", {});
  },
};
