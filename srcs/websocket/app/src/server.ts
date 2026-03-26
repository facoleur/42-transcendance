import { createServer } from "http";
import Redis from "ioredis";
import { Server } from "socket.io";
import { authService } from "./services/auth.service";
import { pub } from "./services/redis.service";

const httpServer = createServer();

const redis = new Redis({ host: "redis" });

export const io = new Server(httpServer, {
  cors: {
    origin: "/",
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const token = authService.getToken(socket.handshake);
  if (!token) return next(new Error("Unauthorized"));

  const user = await authService.isValidToken(token);
  if (!user) return next(new Error("Unauthorized"));

  socket.user = user;

  // console.log("[SOCKET]: ", socket);

  next();
});

io.on("connection", async (socket) => {
  const userId = socket.user.id;

  socket.join(`user:${userId}`);

  await redis.sadd("presence:online", userId);

  socket.broadcast.to([...socket.rooms]).emit("user:online", { userId });
  pub.publish("user:getChannels", JSON.stringify({ userId }));

  socket.on("disconnect", () => {
    const room = io.sockets.adapter.rooms.get(`user:${userId}`);
    if (room && room.size > 0) return;

    redis.srem("presence:online", userId);
    socket.broadcast.to([...socket.rooms]).emit("user:offline", { userId });
  });

  socket.on("presence:get", async (userIds: string[], callback) => {
    const online = await redis.smismember("presence:online", userIds);
    const result = userIds.reduce((acc, id, i) => {
      acc[id] = online[i] ? "online" : "offline";
      return acc;
    }, {} as Record<string, string>);
    callback(result);
  });

  // ── Server rooms (for voice channel discovery) ───────────
  socket.on("server:join", ({ serverId }: { serverId: string }) => {
    socket.join(`server:${serverId}`);
  });

  socket.on("server:leave", ({ serverId }: { serverId: string }) => {
    socket.leave(`server:${serverId}`);
  });

  // ── Voice signaling ──────────────────────────────────────
  socket.on(
    "voice:join",
    (data: {
      channelId: string;
      serverId: string;
      peerId: string;
      username: string;
      avatarUrl: string;
    }) => {
      socket.join(`voice:${data.channelId}`);
      socket.to(`voice:${data.channelId}`).emit("voice:join", data);
    }
  );

  socket.on(
    "voice:leave",
    (data: { channelId: string; serverId: string; peerId: string }) => {
      socket.to(`voice:${data.channelId}`).emit("voice:leave", data);
      socket.leave(`voice:${data.channelId}`);
    }
  );
});

httpServer.listen(3001, () => {});
