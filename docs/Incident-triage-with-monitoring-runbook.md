# Runbook: Concord incident triage using monitoring

Fast path for incident triage using Prometheus + Grafana.

## 1) First 60 Seconds

1. Open `Concord - Overview` dashboard.
2. Check:
- Backend Error Ratio (5xx)
- Backend Latency (p95/p99)
- Backend In-flight Requests
- Integration Health (`postgres`, `redis`, `keycloak`)
- Redis/Postgres Exporters Up
3. If something is red/spiking, jump to the matching drilldown dashboard.

## 2) Symptom -> Where to Look

- High 5xx ratio
  - `Concord - Backend Drilldown`
  - Panels: `4xx / 5xx Rates`, `Requests by Route / Method / Status`, `Top Slow Routes (p95)`

- High latency (p95/p99)
  - `Concord - Backend Drilldown`
  - Panels: `Latency Quantiles (p50/p95/p99)`, `Top Slow Routes (p95)`, `Event Loop Lag (Backend)`

- App feels overloaded / timeouts
  - `Concord - Overview`
  - Panels: `Backend In-flight Requests`, `Backend Process CPU / Memory`

- Realtime/websocket issues
  - `Concord - Overview`
  - Panel: `Websocket Connections + Auth Failures`
  - If auth failures spike: validate token/cookie flow first.

- Dependency instability
  - `Concord - Overview`
  - Panel: `Integration Health`
  - Then `Concord - Infrastructure Drilldown` for Postgres/Redis details.

- Infra/runtime suspicion
  - `Concord - Infrastructure Drilldown`
  - Panels: Postgres/Redis health + container CPU/memory/restarts.

## 3) Core PromQL Checks

Use in Prometheus UI (`/graph`) for quick confirmation.

- Backend availability
```promql
up{job="backend"}
```

- Backend request volume (req/min)
```promql
sum(rate(http_requests_total[5m])) * 60
```

- Backend 5xx ratio
```promql
sum(rate(http_requests_total{status_code=~"5.."}[5m]))
/
clamp_min(sum(rate(http_requests_total[5m])), 1e-9)
```

- Backend p95 latency
```promql
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

- Backend event loop lag (p99)
```promql
nodejs_eventloop_lag_p99_seconds{job="backend"}
```

- Dependency probe status
```promql
integration_up{service=~"postgres|redis|keycloak"}
```

- Probe failures in last 5m
```promql
increase(integration_probe_failures_total[5m])
```

- Websocket auth failures in last 5m
```promql
increase(websocket_auth_failures_total[5m])
```

## 4) Quick Interpretations

- `integration_up=0`: app cannot reach dependency reliably.
- High `in-flight` + rising latency: likely saturation/slow downstream.
- High event-loop lag + high CPU: likely Node main-thread pressure.
- 4xx spike without 5xx spike: likely client/auth/request-shape issue.
- Restart trend > 0: container churn; check logs immediately.

## 5) Immediate Actions (No-Code)

1. Confirm failing component with `up` and integration probes.
2. Scope impact by route (`Top Slow Routes`, route/status panel).
3. Check container restarts/CPU/memory for backend + dependencies.
4. Pull logs for the failing service(s).
5. If dependency down, prioritize dependency recovery before app tuning.

## 6) Known Dashboard Caveats

- Container CPU/memory are shown by container `short_id` (environment label limitation).
- Container network panel currently reflects host/bridge interface traffic, not per-container per-service traffic.
- Request-rate panels are in `req/min` for readability (`rate(...) * 60`).
