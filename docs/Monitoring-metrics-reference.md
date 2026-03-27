# Concord Monitoring Metrics Reference

This document explains the metrics currently collected and displayed in Grafana, with:
- source of each metric
- where instrumentation/query is defined
- meaning
- operational relevance for this app

## 1) Data Flow Overview

1. Services expose Prometheus-format metrics on `/metrics`.
- Backend endpoint: `srcs/backend/app/src/plugins/metrics.plugin.ts`
- Websocket endpoint: `srcs/websocket/app/src/server.ts`

2. Prometheus scrapes targets (`backend`, `websocket`, `postgres_exporter`, `redis_exporter`, `cadvisor`) via:
- `srcs/monitoring/prometheus/prometheus.yml`

3. Grafana dashboards query Prometheus via the provisioned datasource:
- Datasource: `srcs/monitoring/grafana/provisioning/datasources/datasource.yml`
- Dashboards:
  - `srcs/monitoring/grafana/dashboards/concord-operations-overview.json`
  - `srcs/monitoring/grafana/dashboards/concord-backend-drilldown.json`
  - `srcs/monitoring/grafana/dashboards/concord-infrastructure-drilldown.json`

## 2) Backend Metrics (Fastify)

Instrumentation file:
- `srcs/backend/app/src/plugins/metrics.plugin.ts`

### A. HTTP traffic metrics (custom)

- `http_requests_total{method,route,status_code}`
  - Collected in `onResponse` hook (`httpRequestsTotal.inc(labels)`).
  - Meaning: total API requests by method/route/status.
  - Role: traffic + error-rate base metric.

- `http_request_duration_seconds_bucket` (+ `_sum`, `_count`)
  - Collected in `onResponse` via histogram observe.
  - Meaning: request latency distribution.
  - Role: p50/p95/p99 latency, top slow routes.

- `http_requests_in_flight`
  - `inc()` in `onRequest`, `dec()` in `onResponse`.
  - Meaning: concurrent requests currently being processed.
  - Role: load pressure/saturation signal.

### B. Dependency probes (custom)

- `integration_up{service="postgres|redis|keycloak"}`
  - Set by periodic probes (`SELECT 1`, `PING`, Keycloak discovery URL).
  - Meaning: 1 when dependency probe succeeds, 0 when it fails.
  - Role: dependency availability health.

- `integration_probe_duration_seconds_bucket{service=...}`
  - Observed around each probe execution.
  - Meaning: probe latency distribution.
  - Role: dependency responsiveness degradation.

- `integration_probe_failures_total{service=...}`
  - Incremented on probe failure.
  - Meaning: cumulative failed probes.
  - Role: alerting/incident correlation.

### C. Node runtime metrics (default)

From `client.collectDefaultMetrics({ register })` in backend plugin.
Used in dashboards:
- `process_cpu_seconds_total`
- `process_resident_memory_bytes`
- `nodejs_eventloop_lag_seconds`
- `nodejs_eventloop_lag_p50_seconds`
- `nodejs_eventloop_lag_p99_seconds`

Meaning: process and runtime health (CPU/memory/event loop).
Role: detect CPU pressure, memory growth, event-loop blocking.

## 3) Websocket Metrics

Instrumentation files:
- Metric definitions: `srcs/websocket/app/src/metrics.ts`
- Endpoint exposure: `srcs/websocket/app/src/server.ts`
- Increment points:
  - auth failures + connection counters: `srcs/websocket/app/src/server.ts`
  - Redis message counter: `srcs/websocket/app/src/redis.service.ts`
  - emitted events counter: `srcs/websocket/app/src/handlers/channel.handler.ts`, `srcs/websocket/app/src/handlers/message.handler.ts`

### A. Connection/auth metrics (custom)

- `websocket_connections_active` (Gauge)
  - `inc()` on `connection`, `dec()` on `disconnect`.
  - Meaning: currently connected websocket clients.
  - Role: realtime load level.

- `websocket_connections_total` (Counter)
  - `inc()` on each new connection.
  - Meaning: total accepted connections over time.
  - Role: connection churn/trend.

- `websocket_auth_failures_total` (Counter)
  - Incremented on missing/invalid token in `io.use` middleware.
  - Meaning: auth failures count.
  - Role: auth issues, client misconfig, abuse signal.

### B. Redis/event throughput metrics (custom)

- `websocket_redis_messages_total{channel}`
  - Incremented on Redis pub/sub message receive.
  - Meaning: inbound pub/sub message volume by channel.
  - Role: realtime message pipeline activity.

- `websocket_events_emitted_total{event}`
  - Incremented before socket emits in handlers.
  - Meaning: outbound websocket event volume by event.
  - Role: fan-out/notification activity.

### C. Node runtime metrics (default)

Also collected for websocket process via `collectDefaultMetrics`.
Role: independent runtime health for websocket service.

## 4) Exporter / Infra Metrics

### A. Postgres exporter

Source target in Prometheus config:
- job: `postgres_exporter` in `srcs/monitoring/prometheus/prometheus.yml`

Used metrics:
- `up{job="postgres_exporter"}`
- `pg_stat_database_numbackends`
- `pg_stat_database_xact_commit`, `pg_stat_database_xact_rollback`
- `pg_stat_database_blks_hit`, `pg_stat_database_blks_read`

Role: DB availability, concurrency, throughput, cache efficiency.

### B. Redis exporter

Source target:
- job: `redis_exporter`

Used metrics:
- `up{job="redis_exporter"}`
- `redis_connected_clients`
- `redis_memory_used_bytes`
- `redis_commands_processed_total`

Role: cache/broker health, load, and memory pressure.

### C. cAdvisor

Source target:
- job: `cadvisor`

Used metrics:
- `container_cpu_usage_seconds_total`
- `container_memory_working_set_bytes`
- `container_network_receive_bytes_total`
- `container_network_transmit_bytes_total`
- `container_start_time_seconds`

Role: container runtime resource and restart visibility.

Note:
- In this environment, cAdvisor labels are primarily container `id` for CPU/memory/restart.
- Network I/O is currently visualized at host/bridge interface level (`id="/"`).

## 5) Dashboard-by-Dashboard Mapping

## 5.1 Concord - Overview
File: `srcs/monitoring/grafana/dashboards/concord-operations-overview.json`

- Backend Request Rate (req/min)
  - Query: `sum(rate(http_requests_total[5m])) * 60`
  - Why: top-line API traffic indicator.

- Backend Error Ratio (5xx)
  - Query: `sum(rate(http_requests_total{status_code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))`
  - Why: backend reliability/incident signal.

- Backend Latency (p95/p99)
  - Query: `histogram_quantile(...)` over `http_request_duration_seconds_bucket`
  - Why: user-perceived performance tail.

- Backend In-flight Requests
  - Query: `http_requests_in_flight`
  - Why: concurrency pressure.

- Backend Process CPU / Memory
  - Queries: `rate(process_cpu_seconds_total{job="backend"}[5m])`, `process_resident_memory_bytes{job="backend"}`
  - Why: capacity and leak/saturation indicators.

- Websocket Connections + Auth Failures
  - Queries: `websocket_connections_active`, `increase(websocket_connections_total[5m])`, `increase(websocket_auth_failures_total[5m])`
  - Why: realtime load and auth-quality signal.

- Redis/Postgres Exporters Up
  - Query: `up{job=~"redis_exporter|postgres_exporter"}`
  - Why: exporter/scrape availability.

- Integration Health
  - Query: `integration_up{service=~"postgres|redis|keycloak"}`
  - Why: app dependency health from app perspective.

- Container CPU/Memory (by short_id)
  - Queries from cAdvisor ID labels.
  - Why: quick runtime resource sanity.

## 5.2 Concord - Backend Drilldown
File: `srcs/monitoring/grafana/dashboards/concord-backend-drilldown.json`

- Requests by Route / Method / Status (req/min)
  - Query groups by `{route, method, status_code}`.
  - Why: isolate problematic routes/statuses.

- 4xx / 5xx Rates (req/min)
  - Why: distinguish client-side vs server-side error trends.

- Latency Quantiles (p50/p95/p99)
  - Why: median vs tail latency behavior.

- In-flight Requests
- Backend CPU Cores
- Backend RSS Memory
  - Why: correlate latency/errors with process pressure.

- Event Loop Lag (Backend)
  - Queries: `nodejs_eventloop_lag_seconds`, `..._p50_seconds`, `..._p99_seconds` with `{job="backend"}`
  - Why: detect main-thread blocking and runtime jitter.

- Integration Probe Latency (p95) / Failures (5m)
  - Why: dependency quality degradation details.

- Top Slow Routes (p95)
  - Why: quickest route-level hotspot list.

## 5.3 Concord - Infrastructure Drilldown
File: `srcs/monitoring/grafana/dashboards/concord-infrastructure-drilldown.json`

- Postgres: exporter up, connections, tx/sec, cache hit ratio
- Redis: exporter up, clients/memory, ops/sec
- Containers: CPU/memory by ID, host/bridge network I/O, restart trend

Why this dashboard exists:
- It separates app-path debugging from infra dependency/runtime debugging.

## 6) Suggestions / Next Improvements

1. Add a dedicated glossary panel in Grafana (or runbook link) for metric units (`req/min`, `percentunit`, `seconds`, `bytes`).
2. Add recording rules in Prometheus for expensive repeated expressions (p95/p99 and error ratio) to simplify dashboard queries.
3. If you want service names instead of cAdvisor IDs, add a metadata mapping layer (or alternate runtime metrics source) to map container IDs to compose service names.
4. Add nginx exporter scrape + dashboard panels once nginx exporter wiring is finalized in Prometheus.
5. Add alert rules corresponding to current dashboard intent (high 5xx ratio, high p95, dependency down, restart spikes).

---
If you want, I can also produce a short “on-call cheat sheet” version of this (1 page, only what to check first during incidents).
