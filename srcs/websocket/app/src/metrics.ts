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
[
  "server:created",
  "server:joined",
  "server:left",
  "server:banned",
  "message:created",
  "channel:created",
  "user:channels",
  "friend:requests",
  "friend:updated",
].forEach((channel) => websocketRedisMessagesTotal.labels(channel).inc(0));

[
  "message:created",
  "member:joined",
  "server:added",
  "member:left",
  "server:removed",
  "member:banned",
  "friend:requests",
  "friend:updated",
  "user:online",
  "user:offline",
  "voice:join",
  "voice:leave",
].forEach((event) => websocketEventsEmittedTotal.labels(event).inc(0));
