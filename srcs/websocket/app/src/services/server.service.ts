import { io } from "../server";
import { emitToRoom } from "../emit";
import { SOCKET_EVENTS } from "../events";

export const serverService = {
  // server:created is handled by server:joined (creator joins their own server)
  serverCreated(_message: string) {},

  async serverJoined(message: string) {
    const { id: serverId, userId } = JSON.parse(message);
    await io.in(`user:${userId}`).socketsJoin(`server:${serverId}`);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.MEMBER_JOINED, { serverId });
    emitToRoom(`user:${userId}`, SOCKET_EVENTS.SERVER_ADDED, { serverId });
  },

  async serverLeft(message: string) {
    const { serverId, userId } = JSON.parse(message);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.MEMBER_LEFT, { serverId });
    emitToRoom(`user:${userId}`, SOCKET_EVENTS.SERVER_REMOVED, { serverId });
    await io.in(`user:${userId}`).socketsLeave(`server:${serverId}`);
  },

  async serverBanned(message: string) {
    const { serverId, userId } = JSON.parse(message);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.MEMBER_BANNED, { serverId, userId });
  },

  async serverDeleted(message: string) {
    const { serverId } = JSON.parse(message);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.SERVER_DELETED, { serverId });
  },

  async serverUpdated(message: string) {
    const { serverId } = JSON.parse(message);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.SERVER_UPDATED, { serverId });
  },

  async memberPromoted(message: string) {
    const { serverId } = JSON.parse(message);
    emitToRoom(`server:${serverId}`, SOCKET_EVENTS.MEMBER_PROMOTED, { serverId });
  },
};
