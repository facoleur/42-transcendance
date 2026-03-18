import type { Server as IOServer } from "socket.io";
import type { FastifyBaseLogger } from "fastify";

export function startRealtime(io: IOServer, log: FastifyBaseLogger) {
  setInterval(() => {
    const payload = {
      type: "analytics:update",
      at: new Date().toISOString(),
    };
    io.emit("analytics:update", payload);
    log.info(payload, "pushed analytics:update");
  }, 10000);
}
