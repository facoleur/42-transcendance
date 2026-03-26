import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import * as client from "prom-client";
import prisma from "../prisma";
import { pub as redisClient } from "../redis";

export const metricsPlugin = fp(async (server: FastifyInstance) => {
  const register = new client.Registry();
  client.collectDefaultMetrics({ register }); // collect default Node.js metrics for the process
  const probeIntervalMs = Number(
    process.env.INTEGRATION_PROBE_INTERVAL_MS ?? 15000,
  );
  const keycloakProbeTimeoutMs = Number(
    process.env.INTEGRATION_PROBE_TIMEOUT_MS ?? 5000,
  );
  const keycloakInternalUrl = (
    process.env.KC_INTERNAL_URL ?? "http://keycloak:8080"
  ).replace(/\/+$/, "");
  const keycloakRealm = process.env.KEYCLOAK_REALM ?? "concord";
  const keycloakDiscoveryUrl = `${keycloakInternalUrl}/realms/${encodeURIComponent(keycloakRealm)}/.well-known/openid-configuration`;
  type IntegrationService = "postgres" | "redis" | "keycloak";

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

  const integrationUp = new client.Gauge({
    name: "integration_up",
    help: "Current integration status for critical dependencies",
    labelNames: ["service"] as const,
    registers: [register],
  });

  const integrationProbeDurationSeconds = new client.Histogram({
    name: "integration_probe_duration_seconds",
    help: "Integration probe duration in seconds",
    labelNames: ["service"] as const,
    buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register],
  });

  const integrationProbeFailuresTotal = new client.Counter({
    name: "integration_probe_failures_total",
    help: "Total number of failed integration probes",
    labelNames: ["service"] as const,
    registers: [register],
  });

  const probeInFlight: Record<IntegrationService, boolean> = {
    postgres: false,
    redis: false,
    keycloak: false,
  };

  // Probe
  const runProbe = async (service: IntegrationService): Promise<void> => {
    if (probeInFlight[service]) {
      return;
    }

    probeInFlight[service] = true;
    const startTime = process.hrtime.bigint();

    try {
      if (service === "postgres") {
        await prisma.$queryRawUnsafe("SELECT 1");
      } else if (service === "redis") {
        await redisClient.ping();
      } else {
        const controller = new AbortController();
        const timeout = setTimeout(
          () => controller.abort(),
          keycloakProbeTimeoutMs,
        );
        let response: Response;
        try {
          response = await fetch(keycloakDiscoveryUrl, {
            method: "GET",
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeout);
        }

        if (!response.ok) {
          throw new Error(
            `Keycloak probe failed with status ${response.status}`,
          );
        }
      }

      integrationUp.set({ service }, 1);
    } catch (err) {
      integrationUp.set({ service }, 0);
      integrationProbeFailuresTotal.inc({ service });
      server.log.warn({ err, service }, "Integration probe failed");
    } finally {
      const durationSeconds = Number(process.hrtime.bigint() - startTime) / 1e9;
      integrationProbeDurationSeconds.observe({ service }, durationSeconds);
      probeInFlight[service] = false;
    }
  };

  // Run probes in the background so dependency checks never affect API latency.
  void runProbe("postgres");
  void runProbe("redis");
  void runProbe("keycloak");

  // start probe loop
  const probeTimer = setInterval(() => {
    void runProbe("postgres");
    void runProbe("redis");
    void runProbe("keycloak");
  }, probeIntervalMs);

  server.addHook("onRequest", async (req) => {
    if (req.raw.url === "/metrics") {
      return;
    }

    httpRequestsInFlight.inc(); // increment requests in flight
    req.metricsStartTime = process.hrtime.bigint(); // latency
  });

  server.addHook("onResponse", async (req, reply) => {
    if (req.raw.url === "/metrics") {
      return;
    }

    // decrement requests in flight
    httpRequestsInFlight.dec();

    // latency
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

    httpRequestDurationSeconds.observe(labels, durationSeconds);

    // increment total request count
    httpRequestsTotal.inc(labels);
  });

  server.addHook("onClose", async () => {
    clearInterval(probeTimer); // stop probe loop
  });

  server.get("/metrics", async (_req, reply) => {
    try {
      reply.header("Content-Type", register.contentType);
      return await register.metrics();
    } catch (err) {
      server.log.error(err);
      reply.code(500).type("text/plain; charset=utf-8");
      return "metrics collection failed";
    }
  });
});
