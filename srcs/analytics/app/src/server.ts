import Fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import { Server as IOServer } from "socket.io";

import { healthRoutes } from "./routes/health.routes";
import { analyticsRoutes } from "./routes/analytics.routes";
import { exportRoutes } from "./routes/export.routes";
import { startRealtime } from "./services/realtime.service";

const PORT = Number(process.env.PORT ?? 3010);
const HOST = "0.0.0.0";

async function main() {
  const app = Fastify({
    logger: true,
  });

  const allowedOrigins = new Set([
    "http://localhost:3011",
    "http://localhost:3000",
    "http://localhost",
    "http://localhost:80",
  ]);

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.has(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked for origin: ${origin}`), false);
    },
    methods: ["GET", "OPTIONS"],
  });

  await app.register(swagger);
  await app.register(swaggerUI, { routePrefix: "/api/docs" });
  await app.register(healthRoutes);
  await app.register(analyticsRoutes);
  await app.register(exportRoutes);

  app.setErrorHandler((err, req, reply) => {
    req.log.error(err);
    const status = (err as any).statusCode ?? 500;
    reply.code(status).send({
      statusCode: status,
      error: "Internal Server Error",
      message: err.message,
    });
  });

  await app.ready();

  const io = new IOServer(app.server, {
    cors: {
      origin: Array.from(allowedOrigins),
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    app.log.info({ id: socket.id }, "analytics socket connected");
  });

  startRealtime(io, app.log);

  await app.listen({ port: PORT, host: HOST });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
