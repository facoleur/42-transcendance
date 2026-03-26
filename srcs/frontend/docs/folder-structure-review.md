# Folder Structure Review

## Overall Assessment

The project is a Discord-like app with a solid multi-service architecture. The recent flattening from `srcs/requirements/` to `srcs/<service>/` is cleaner, but has left some issues behind.

---

## Critical Issue

**`docker-compose.yml` references the old `./requirements/` paths** but the services have been moved to `./backend`, `./frontend`, etc.:

```yaml
build: ./requirements/keycloak   # broken
build: ./requirements/backend    # broken
build: ./requirements/frontend   # broken
```

All `build:`, `volumes:`, and `nginx` mount paths in `srcs/docker-compose.yml` need to be updated to the new flat paths.

---

## Other Issues

**`srcs/requirements/frontend/` leftover** — this directory is now empty and should be removed entirely.

**`.env` checked into git** — `srcs/.env` appears as a tracked file. It should be in `.gitignore`.

**Backend naming inconsistency** — most files use kebab-case but `serverRole.repo.ts` and `serverRole.service.ts` use camelCase. Pick one convention and stick with it.

**`srcs/websocket/app/` nesting** — there's an unnecessary `app/` subdirectory inside `websocket/`. The source lives at `srcs/websocket/app/src/`, whereas `backend` and `frontend` have their source directly at `srcs/backend/src/`. This inconsistency makes the structure less intuitive.

**`src/lib/socket-context.tsx`** — a React context sitting in `lib/` is a bit of a mismatch. `lib/` typically holds pure utilities. Consider a `contexts/` folder or moving it alongside the hook in `hooks/`.

**`srcs/frontend/db.json`** — presumably a mock/fixture file. If so, it could live under a `fixtures/` or `mocks/` directory to make intent clearer.

---

## What's Working Well

- **Backend layering** (`routes` → `services` → `repositories`) is clean and consistent
- **Frontend hooks** are domain-organized (`hooks/servers/`, `hooks/friends/`, etc.) which scales well
- **`services/queries/`** as a TanStack Query layer separated from the raw `api-client.ts` is a good pattern
- **`components/ui/`** vs feature-level components is a solid separation
- **i18n** is well-organized with per-domain message files
- The `docs/` and `org/` split at root is thoughtful for a team project

---

## Summary

| Area                           | Status                           |
| ------------------------------ | -------------------------------- |
| `docker-compose.yml` paths     | Broken — must fix                |
| `srcs/requirements/` leftovers | Should be deleted                |
| `.env` in git                  | Should be gitignored             |
| Backend file naming            | Inconsistent casing              |
| `websocket/app/` nesting       | Inconsistent with other services |
| `socket-context.tsx` in `lib/` | Minor misplacement               |
| Backend architecture           | Good                             |
| Frontend architecture          | Good                             |
| WebSocket architecture         | Clean                            |
