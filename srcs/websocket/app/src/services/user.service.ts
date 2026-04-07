import { io } from "../server";
import { websocketEventsEmittedTotal } from "../metrics";
import { SOCKET_EVENTS } from "../events";

export const userService = {
  async onUserConnected(message: string) {
    const { userId, channels, serverIds } = JSON.parse(message);

    await joinChannelRooms(
      userId,
      channels.map((ch: { id: string }) => ch.id),
    );
    await joinServerRooms(userId, serverIds ?? []);
    broadcastPresence(userId);
  },
};

async function joinChannelRooms(userId: string, channelIds: string[]) {
  await io.in(`user:${userId}`).socketsJoin(channelIds);
}

async function joinServerRooms(userId: string, serverIds: string[]) {
  await io
    .in(`user:${userId}`)
    .socketsJoin(serverIds.map((id) => `server:${id}`));
}

async function broadcastPresence(userId: string) {
  const sockets = await io.in(`user:${userId}`).fetchSockets();

  for (const socket of sockets) {
    const rooms = [...socket.rooms].filter(
      (r) => r !== `user:${userId}` && r !== socket.id,
    );
    if (rooms.length === 0) continue;

    // Tell everyone in shared rooms that this user is online
    websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.USER_ONLINE });
    io.to(rooms).except(`user:${userId}`).emit(SOCKET_EVENTS.USER_ONLINE, { userId });

    // Tell this user which of their contacts are already online
    const onlineUserIds = new Set<string>();
    for (const room of rooms) {
      const roomSocketIds = io.sockets.adapter.rooms.get(room);
      if (!roomSocketIds) continue;
      for (const socketId of roomSocketIds) {
        const s = io.sockets.sockets.get(socketId);
        if (s && s.user?.id && s.user.id !== userId)
          onlineUserIds.add(s.user.id);
      }
    }
    onlineUserIds.forEach((onlineUserId) => {
      websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.USER_ONLINE });
      io.to(`user:${userId}`).emit(SOCKET_EVENTS.USER_ONLINE, { userId: onlineUserId });
    });
  }
}
