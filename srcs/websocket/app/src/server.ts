import { createServer } from "http";
import Redis from "ioredis";
import { Server } from "socket.io";
import { CLIENT_EVENTS, SOCKET_EVENTS } from "./events";
import {
  register,
  websocketAuthFailuresTotal,
  websocketConnectionsActive,
  websocketConnectionsTotal,
  websocketEventsEmittedTotal,
} from "./metrics";
import { authService } from "./services/auth.service";
import { pub } from "./services/redis.service";

const METRICS_TIMEOUT_MS = 5000;

const httpServer = createServer((req, res) => {
  if (req.url !== "/metrics") {
    res.statusCode = 404;
    res.end("Not found");
    return;
  }

  const metricsPromise = register.metrics();
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(
      () => reject(new Error("metrics collection timeout")),
      METRICS_TIMEOUT_MS
    );
  });

  Promise.race([metricsPromise, timeoutPromise])
    .then((metrics) => {
      res.statusCode = 200;
      res.setHeader("Content-Type", register.contentType);
      res.end(metrics);
    })
    .catch((err) => {
      console.error("metrics endpoint error:", err);
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("metrics collection failed");
    });
});

const redis = new Redis({ host: "redis" });

export const io = new Server(httpServer, {
  cors: {
    origin: "/",
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const token = authService.getToken(socket.handshake);
  if (!token) {
    websocketAuthFailuresTotal.inc();
    return next(new Error("Unauthorized"));
  }

  const user = await authService.isValidToken(token);
  if (!user) {
    websocketAuthFailuresTotal.inc();
    return next(new Error("Unauthorized"));
  }

  socket.user = user;
  next();
});

io.on("connection", async (socket) => {
  websocketConnectionsActive.inc();
  websocketConnectionsTotal.inc();

  const userId = socket.user.id;

  socket.join(`user:${userId}`);

  await redis.sadd("presence:online", userId);

  websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.USER_ONLINE });
  socket.broadcast.to([...socket.rooms]).emit(SOCKET_EVENTS.USER_ONLINE, { userId });
  pub.publish("user:getChannels", JSON.stringify({ userId }));

  socket.on("disconnect", () => {
    websocketConnectionsActive.dec();

    const room = io.sockets.adapter.rooms.get(`user:${userId}`);
    if (room && room.size > 0) return;

    redis.srem("presence:online", userId);
    websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.USER_OFFLINE });
    socket.broadcast.to([...socket.rooms]).emit(SOCKET_EVENTS.USER_OFFLINE, { userId });
  });

  socket.on(CLIENT_EVENTS.PRESENCE_GET, async (userIds: string[], callback) => {
    const online = await redis.smismember("presence:online", userIds);
    const result = userIds.reduce((acc, id, i) => {
      acc[id] = online[i] ? "online" : "offline";
      return acc;
    }, {} as Record<string, string>);
    callback(result);
  });

  // ── Server rooms (for voice channel discovery) ───────────
  socket.on(CLIENT_EVENTS.SERVER_JOIN, ({ serverId }: { serverId: string }) => {
    socket.join(`server:${serverId}`);
  });

  socket.on(CLIENT_EVENTS.SERVER_LEAVE, ({ serverId }: { serverId: string }) => {
    socket.leave(`server:${serverId}`);
  });

  // ── Voice signaling ──────────────────────────────────────
  socket.on(
    CLIENT_EVENTS.VOICE_JOIN,
    (data: {
      channelId: string;
      serverId: string;
      peerId: string;
      username: string;
      avatarUrl: string;
    }) => {
      socket.join(`voice:${data.channelId}`);
      websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.VOICE_JOIN });
      socket.to(`voice:${data.channelId}`).emit(SOCKET_EVENTS.VOICE_JOIN, data);
    }
  );

  socket.on(
    CLIENT_EVENTS.VOICE_LEAVE,
    (data: { channelId: string; serverId: string; peerId: string }) => {
      websocketEventsEmittedTotal.inc({ event: SOCKET_EVENTS.VOICE_LEAVE });
      socket.to(`voice:${data.channelId}`).emit(SOCKET_EVENTS.VOICE_LEAVE, data);
      socket.leave(`voice:${data.channelId}`);
    }
  );
});

httpServer.listen(3001, () => {});
