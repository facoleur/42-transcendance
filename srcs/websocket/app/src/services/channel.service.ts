import { io } from "../server";
import { emitToRoom } from "../emit";
import { SOCKET_EVENTS } from "../events";

export const channelService = {
  channelCreated(message: string) {
    const channel = JSON.parse(message);
    const users = new Set(channel.users);

    // Join all connected sockets for this channel's members to the channel room
    io.sockets.sockets.forEach((socket) => {
      if (users.has(socket.user.id)) {
        socket.join(channel.id);
      }
    });

    // Notify the server room so the frontend refreshes the channel list
    if (channel.serverId) {
      emitToRoom(`server:${channel.serverId}`, SOCKET_EVENTS.CHANNEL_CREATED, {
        channelId: channel.id,
        serverId: channel.serverId,
      });
    } else {
      // Notify each user so their DM list refreshes
      channel.users.forEach((userId: string) => {
        emitToRoom(`user:${userId}`, SOCKET_EVENTS.DM_CREATED, {});
      });
    }
  },

  channelUpdated(message: string) {
    const { channelId, serverId } = JSON.parse(message);
    if (serverId) {
      emitToRoom(`server:${serverId}`, SOCKET_EVENTS.CHANNEL_UPDATED, {
        channelId,
        serverId,
      });
    }
  },

  channelDeleted(message: string) {
    const { channelId, serverId } = JSON.parse(message);
    if (serverId) {
      emitToRoom(`server:${serverId}`, SOCKET_EVENTS.CHANNEL_DELETED, {
        channelId,
        serverId,
      });
    }
  },
};
