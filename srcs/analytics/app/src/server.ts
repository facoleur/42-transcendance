import Fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import { Server as IOServer } from "socket.io";

import { env } from "./config/env";
import { fastifyCorsOptions, socketCorsOptions } from "./config/cors";

import { healthRoutes } from "./routes/health.routes";
import { analyticsRoutes } from "./routes/analytics.routes";
import { exportRoutes } from "./routes/export.routes";
import { ensureRealtimeDbObjects } from "./db/realtime-notify";
import { startRealtime } from "./services/realtime.service";

async function main() {
  const app = Fastify({
    logger: true,
  });

  await app.register(cors, fastifyCorsOptions);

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

  await ensureRealtimeDbObjects();
  app.log.info("analytics realtime DB objects ensured");

  const io = new IOServer(app.server, {
    cors: socketCorsOptions,
  });

  await startRealtime(io, app.log);

  await app.listen({ port: env.PORT, host: env.HOST });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
