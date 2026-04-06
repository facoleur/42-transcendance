import type { FastifyPluginAsync } from "fastify";
import { dbPing } from "../db/health";

export const healthRoutes: FastifyPluginAsync = async (app) => {

  app.get("/api/analytics/health", async () => {
    return {
      ok: true,
      service: "analytics-api",
      ts: new Date().toISOString(),
    };
  });

  app.get("/health/db", async () => {
    const ok = await dbPing();
    return {
      ok,
      service: "analytics",
      db: ok ? "up" : "down"
    };
  });
  
};
