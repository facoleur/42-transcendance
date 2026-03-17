import * as client from "prom-client";

export const register = new client.Registry();
client.collectDefaultMetrics({ register }); // collect default Node.js metrics for the process

export const websocketConnectionsActive = new client.Gauge({
  name: "websocket_connections_active",
  help: "Current number of active websocket connections",
  registers: [register],
});

export const websocketConnectionsTotal = new client.Counter({
  name: "websocket_connections_total",
  help: "Total number of websocket connections accepted",
  registers: [register],
});

export const websocketAuthFailuresTotal = new client.Counter({
  name: "websocket_auth_failures_total",
  help: "Total number of websocket authentication failures",
  registers: [register],
});

export const websocketRedisMessagesTotal = new client.Counter({
  name: "websocket_redis_messages_total",
  help: "Total number of Redis pub/sub messages received by the websocket service",
  labelNames: ["channel"] as const,
  registers: [register],
});

export const websocketEventsEmittedTotal = new client.Counter({
  name: "websocket_events_emitted_total",
  help: "Total number of websocket events emitted to clients",
  labelNames: ["event"] as const,
  registers: [register],
});

// Initialize known label values so time series exist before first event emit.
websocketRedisMessagesTotal.labels("init").inc(0);
websocketRedisMessagesTotal.labels("/api/channels/create").inc(0);
websocketRedisMessagesTotal.labels("/api/messages/create").inc(0);
websocketRedisMessagesTotal.labels("/api/requests/create").inc(0);
websocketEventsEmittedTotal.labels("channel-new").inc(0);
websocketEventsEmittedTotal.labels("/api/messages/create").inc(0);
