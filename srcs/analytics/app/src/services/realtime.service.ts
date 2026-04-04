import { Client } from "pg";
import type { Server as IOServer } from "socket.io";
import type { FastifyBaseLogger } from "fastify";

const CHANNEL = "analytics_events";

function buildConnectionString(): string {
  return `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`;
}

export async function startRealtime(
  io: IOServer,
  log: FastifyBaseLogger,
): Promise<void> {
  const client = new Client({
    connectionString: buildConnectionString(),
  });

  await client.connect();
  await client.query(`LISTEN ${CHANNEL}`);

  log.info({ channel: CHANNEL }, "listening for postgres notifications");

  let debounceTimer: NodeJS.Timeout | null = null;

  const emitUpdate = (reason: string) => {
    const payload = {
      type: "analytics:update",
      reason,
      at: new Date().toISOString(),
    };

    io.emit("analytics:update", payload);
    log.info(payload, "pushed analytics:update");
  };

  const scheduleEmit = (reason: string) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      emitUpdate(reason);
    }, 300);
  };

  client.on("notification", (msg) => {
    log.info(
      {
        channel: msg.channel,
        payload: msg.payload,
      },
      "received postgres notification",
    );

    scheduleEmit(msg.payload ?? "db-change");
  });

  client.on("error", (err) => {
    log.error(err, "postgres realtime listener error");
  });

  io.on("connection", (socket) => {
    log.info({ id: socket.id }, "analytics socket connected");

    socket.emit("analytics:update", {
      type: "analytics:update",
      reason: "initial-connect",
      at: new Date().toISOString(),
    });
  });
}
