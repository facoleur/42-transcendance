import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import * as client from "prom-client";

export const metricsPlugin = fp(async (server: FastifyInstance) => {
  const register = new client.Registry();
  client.collectDefaultMetrics({ register });

  const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"] as const,
    registers: [register],
  });

  const httpRequestDurationSeconds = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"] as const,
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    registers: [register],
  });

  const httpRequestsInFlight = new client.Gauge({
    name: "http_requests_in_flight",
    help: "Current number of in-flight HTTP requests",
    registers: [register],
  });

  server.addHook("onRequest", async (req) => {
    if (req.raw.url === "/metrics") {
      return;
    }

    httpRequestsInFlight.inc();
    req.metricsStartTime = process.hrtime.bigint();
  });

  server.addHook("onResponse", async (req, reply) => {
    if (req.raw.url === "/metrics") {
      return;
    }

    httpRequestsInFlight.dec();

    const startTime = req.metricsStartTime;
    if (startTime === undefined) {
      return;
    }

    const durationSeconds = Number(process.hrtime.bigint() - startTime) / 1e9;
    const route = req.routeOptions.url ?? "unknown";

    const labels = {
      method: req.method,
      route,
      status_code: String(reply.statusCode),
    };

    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, durationSeconds);
  });

  server.get("/metrics", async (_req, reply) => {
    reply.header("Content-Type", register.contentType);
    return register.metrics();
  });
});
