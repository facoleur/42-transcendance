import { io } from "../server";
import { websocketEventsEmittedTotal } from "../metrics";

export const serverService = {
  serverCreated(_message: string) {},

  async serverJoined(message: string) {
    const { id: serverId, userId } = JSON.parse(message);
    await io.in(`user:${userId}`).socketsJoin(`server:${serverId}`);
    websocketEventsEmittedTotal.inc({ event: "member:joined" });
    io.to(`server:${serverId}`).emit("member:joined", { serverId });
    websocketEventsEmittedTotal.inc({ event: "server:added" });
    io.to(`user:${userId}`).emit("server:added", { serverId });
  },

  async serverLeft(message: string) {
    const { serverId, userId } = JSON.parse(message);
    websocketEventsEmittedTotal.inc({ event: "member:left" });
    io.to(`server:${serverId}`).emit("member:left", { serverId });
    websocketEventsEmittedTotal.inc({ event: "server:removed" });
    io.to(`user:${userId}`).emit("server:removed", { serverId });
    await io.in(`user:${userId}`).socketsLeave(`server:${serverId}`);
  },

  async serverBanned(message: string) {
    const { serverId } = JSON.parse(message);
    websocketEventsEmittedTotal.inc({ event: "member:banned" });
    io.to(`server:${serverId}`).emit("member:banned", { serverId });
  },
};
