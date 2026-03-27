_This project has been created as part of the 42 curriculum by @coffor, @fallan, @ichpakov and @lferro._

# Concord

## Description
Concord is our `ft_transcendence` project at Ecole 42 Lausanne: a Discord-like web application with servers, channels, direct messages, voice channels, friend management, role-based moderation, and real-time presence.

The project is containerized and split into dedicated services:
- frontend (`Next.js`)
- backend API (`Fastify`)
- realtime gateway (`Socket.IO`)
- auth provider (`Keycloak`)
- data layer (`PostgreSQL`, `Redis`)
- reverse proxy (`Nginx`)
- monitoring (`Prometheus`, `Grafana`, exporters)

## Team information
Attribution below is based on the repository commit history, grouped by author aliases:
- `Facoleur`: 235 commits
- `Francis`: 106 commits (`Hullow`, `fallan`, `Francis Allan`)
- `Chika`: 24 commits (`Chika`, expected login alias `chioffor`)
- `Ilia`: 12 commits (`ichpakov`, `Iliachpa`, `Ilia Chpakovski`, expected login alias `iliachpak`)

Roles used for this README:
- **Product Owner**: Facoleur
  - product scope, frontend delivery direction, integration priorities
- **Project Manager / Scrum Master**: Francis
  - task organization, team workflow/process docs, monitoring/deployment coordination
- **Technical Lead / Architect**: Ilia
  - early architecture direction, technical structure experiments, data/analytics explorations
- **Developer (backend/auth/testing lead)**: Chika
  - backend endpoint implementation and integration test coverage
- **Developers**: all team members contributed code

## project management
- Work was organized asynchronously through GitLab issues + merge requests.
- Conventional commit naming was used for issues and commits (`feat`, `fix`, `docs`, etc.).
- Reviews were performed through merge requests with designated reviewers.
- Team communication used Discord + regular sync meetings.
- Team conventions and workflow rules are documented in `org/Contributing.md`.

## Instructions
### prerequisites
- Docker + Docker Compose plugin
- GNU Make

### local development
```bash
# from repo root
make
```

Default access points:
- app: `https://localhost:1443`
- API docs (Swagger): `https://localhost:1443/api/docs`
- socket docs (AsyncAPI static export): `https://localhost:1443/api/socket/docs`
- Keycloak admin: `https://localhost:1443/admin/` (and host-mapped `http://localhost:18080`)
- Grafana: `http://localhost:3002`

Notes:
- HTTPS uses a self-signed certificate in dev; your browser will warn on first access.
- Environment values are read from `srcs/.env`.
- Before sharing/deploying, replace all default/dev credentials.

### useful commands
```bash
make logs SERVICE=backend
make ps
make restart SERVICE=frontend
make clean
make fclean
```

### production profile
```bash
make prod
make prod-ps
make prod-logs
```

## technical stack
### frontend
- `Next.js 16` + `React 19` + `TypeScript`
- `@tanstack/react-query` for server-state/cache workflows
- `zustand` for socket/presence state
- `next-intl` for i18n scaffolding
- `PeerJS` + WebRTC client flow for voice channels
- custom reusable UI layer in `srcs/frontend/src/components/ui`

### backend and realtime
- `Fastify` API (`srcs/backend/app`)
- `Socket.IO` realtime service (`srcs/websocket/app`)
- `Keycloak` for auth and identity flows
- `Redis` pub/sub and presence state

### data
- `PostgreSQL` as source of truth
- `Prisma` ORM/client generation for backend persistence

### devops and observability
- `Docker Compose` orchestration (`dev` and `prod` profiles)
- `Nginx` reverse proxy + TLS termination
- `Prometheus` + `Grafana` + exporters (`postgres_exporter`, `redis_exporter`, `nginx_exporter`, `cAdvisor`)

### why these choices
- Fastify + Next.js keep a modern TypeScript stack end to end.
- Keycloak externalizes authentication complexity (token lifecycle, identity provider capabilities).
- Redis + Socket.IO provide low-latency cross-service event distribution.
- Docker Compose made local integration and service isolation manageable for a school team project.

## database schema
Main schema source: `srcs/backend/app/prisma/schema.prisma`

```mermaid
erDiagram
    User ||--o{ Message : writes
    User ||--o{ Request : sends
    User ||--o{ Request : receives
    User ||--o{ ServerRole : has
    User ||--o{ ServerBan : can_be
    User ||--o{ UserBlock : blocks
    Server ||--o{ Channel : contains
    Server ||--o{ ServerRole : has_roles
    Server ||--o{ ServerBan : has_bans
    Channel ||--o{ Message : stores
    User }o--o{ Channel : joins_dm
```

Key entities and fields:
- `User`: `id`, `username`, `email`, optional `bio`, optional `avatar`
- `Server`: `id`, `name`, optional `logo`
- `Channel`: `id`, optional `name`, `type` (`text`, `voice`, `dm`), optional `serverId`
- `Message`: `id`, `text`, `userId`, `channelId`, `createdAt`
- `ServerRole`: user/server role (`admin`, `user`)
- `ServerBan`, `UserBlock`, `Request`: moderation + friendship workflow data

## features list
| Feature | What is implemented | Main contributors (git history) |
|---|---|---|
| Authentication | Keycloak login/exchange/logout, token verification, protected routes | Chika, Facoleur |
| User profile | `me` profile, bio update, avatar upload | Facoleur, Chika |
| Server lifecycle | discover, create, join, leave, rename, delete servers | Facoleur, Chika |
| Moderation and roles | member listing, promote/demote, kick, ban/unban | Facoleur, Chika |
| Channel management | create/rename/delete text and voice channels | Facoleur, Chika |
| Messaging | server text channels + DM channels + realtime message fan-out | Facoleur, Chika |
| Friends | add/remove friends, request accept/reject/cancel, friend updates | Facoleur, Chika |
| Presence | online/offline status over websocket events | Facoleur, Chika |
| Voice channels | voice join/leave signaling and peer connection flow | Facoleur (primary), Chika |
| Monitoring | metrics endpoints, dashboards, alerting, exporters | Francis |
| API documentation | Swagger docs for HTTP + generated socket docs | Chika, Facoleur |

Explicitly not shipped (as documented in `docs/Features.md`):
- reactions
- server invites
- typing indicators
- read receipts
- file uploads inside chat messages
- screen sharing and bots

## modules
Claimed modules for the current repository state:

| Module | Type | Points | How it is implemented | Main contributors |
|---|---:|---:|---|---|
| Use a framework for frontend and backend | Major | 2 | Next.js frontend + Fastify backend | Facoleur, Chika |
| Real-time features via WebSockets | Major | 2 | Socket.IO service, realtime events, presence, message fan-out | Facoleur, Chika |
| Allow users to interact | Major | 2 | chat, profile, friends, DMs | Facoleur, Chika |
| Standard user management and authentication | Major | 2 | profile update, avatar upload, auth middleware, Keycloak integration | Chika, Facoleur |
| Organization system | Major | 2 | servers as organizations with membership and role-based actions | Facoleur, Chika |
| Backend as microservices | Major | 2 | separated backend API + websocket service + shared Redis pub/sub | Facoleur, Chika, Ilia |
| Monitoring with Prometheus and Grafana | Major | 2 | Prometheus scraping, Grafana dashboards, alert rules, exporters | Francis |
| Use an ORM for the database | Minor | 1 | Prisma schema/client in backend | Chika |
| Custom design system | Minor | 1 | reusable UI primitives in `srcs/frontend/src/components/ui` | Facoleur |
| File upload and management | Minor | 1 | validated avatar/server-logo upload pipeline | Facoleur, Chika |

Current total: **17 points**.

Not claimed in this README (insufficient final-state evidence in current tree):
- full 3-language translation completion (i18n scaffolding exists, full locale content does not)
- complete PWA offline/installability validation (manifest exists, full delivery proof missing)
- advanced analytics dashboard module from earlier iterations

No custom “module of choice” is claimed in this version.

## individual contributions
### Facoleur
- led most shipped frontend work (navigation, server/channel UI, chat screens, member/friend interactions)
- implemented voice-channel client flow and major realtime UI integration
- contributed to backend/websocket integration and deployment fixes
- challenge handled: stabilizing voice + websocket behavior behind HTTPS/reverse proxy

### Chika
- implemented/refactored large parts of backend routes, handlers, schemas, and services
- integrated auth flows and endpoint contract cleanup
- built the largest share of the `srcs/test` integration tests
- challenge handled: backend refactor while keeping endpoint behavior testable

### Ilia
- contributed initial architecture structure and technical direction documentation
- contributed infra/compose evolution and data-layer experimentation
- developed an analytics module prototype in earlier iterations (not part of final shipped tree)
- challenge handled: evolving architecture while project scope changed during integration

### Francis
- drove PM workflow docs and coordination artifacts (`Contributing`, meeting notes, planning docs)
- implemented the monitoring stack (metrics, dashboards, alerting, runbooks)
- improved compose/make/deploy operations and monitoring documentation
- challenge handled: making monitoring reliable across containerized/dev constraints

## resources
### project documents
- subject and README requirements: `docs/subject.md`
- feature scope: `docs/Features.md`
- example README inspiration: `docs/Example-README.md`
- build workflow: `docs/BUILD.md`
- architecture notes: `docs/architecture/ARCHITECTURE.en.md`
- monitoring references: `docs/Monitoring-reference.md`, `docs/Incident-handling-with-monitoring-runbook.md`

### external references
- Next.js docs: https://nextjs.org/docs
- Fastify docs: https://fastify.dev/docs
- Prisma docs: https://www.prisma.io/docs
- Socket.IO docs: https://socket.io/docs
- Keycloak docs: https://www.keycloak.org/documentation
- Prometheus docs: https://prometheus.io/docs
- Grafana docs: https://grafana.com/docs

### AI usage
AI was used as a productivity tool for repetitive tasks and drafting support (debugging assistance, documentation drafts, and technical research), with manual team review before merge.

[Placeholder] Add a final per-member AI usage log before defense (tool, task, file scope, validation method).  
Short example style (from the provided Example README): “Setup node-tap test framework. Manage test integration for the backend.”

## placeholders to fill before final defense
- [Placeholder] Add 42 intra profile links for each teammate.  
  Example style: “Benjamin Wach ([bwach]) - Project manager”.
- [Placeholder] Confirm the final claimed module list/points against what is demonstrated live during evaluation.
