import { Server, Socket } from "socket.io";
import { createServer } from "http";
import { authService } from "./auth.service";
import { RedisService } from "./redis.service";
import {
  register,
  websocketAuthFailuresTotal,
  websocketConnectionsActive,
  websocketConnectionsTotal,
} from "./metrics";
import { Room } from "./types/room.type";

const redisService = new RedisService();
redisService.register();

export let rooms: Record<string, Room> = {};

const METRICS_TIMEOUT_MS = 5000;

const httpServer = createServer((req, res) => {
  if (req.url !== "/metrics") {
    res.statusCode = 404;
    res.end("Not found");
    return;
  }

  const metricsPromise = register.metrics();
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    setTimeout(
      () => reject(new Error("metrics collection timeout")),
      METRICS_TIMEOUT_MS,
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
export const io = new Server(httpServer, {
  cors: {
    origin: "/",
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const token = authService.getToken(socket.handshake.headers.cookie);

  if (!token) {
    websocketAuthFailuresTotal.inc();
    return next(new Error("Unauthorized"));
  }

  const user = await authService.isValidToken(token);
  if (!user) {
    websocketAuthFailuresTotal.inc();
    return next(new Error("Unauthorized"));
  }

  console.log("io.use: ", user);
  socket.user = user;
  next();
});

io.on("connection", async (socket) => {
  websocketConnectionsActive.inc();
  websocketConnectionsTotal.inc();

  Object.values(rooms).forEach((room) => {
    if (room.users.includes(socket.user.id)) {
      socket.join(room.id);
      console.log(`socket ${socket.user.id} joined room ${room.id}`);
    }
  });

  socket.on("disconnect", () => {
    websocketConnectionsActive.dec();
  });
});

httpServer.listen(3001, () => {
  console.log("server running at http://localhost:3001");
});

const timeoutPromise = new Promise<never>((_resolve, reject) => {
  setTimeout(
    () => reject(new Error("metrics collection timeout")),
    METRICS_TIMEOUT_MS,
  );
});

Promise.resolve(42).then(value => console.log(value)); // 42

