# Build system and how to use it

## Makefile quick map
- `make` / `make all`: start full stack.
- `make build SERVICE=<service>`: build image(s) only.
- `make create SERVICE=<service>`: create container(s) with `--build`, without starting.
- `make up SERVICE=<service>`: start one service.
- `make restart SERVICE=<service>`: restart one service.
- `make logs SERVICE=<service>`: follow logs.
- `make ps`: show status.
- `make rebuild SERVICE=<service>`: rebuild + recreate one service.
- `make clean`: stop stack (`down`).
- `make prune`: remove containers + volumes + locally-built images (`down -v --rmi local --remove-orphans`).
- `make relocal`: clean local stack and rebuild without pulling (`down -v --rmi local --remove-orphans` then `up --build --pull never`).
- `make fclean`: full reset including pulled images (`down -v --rmi all --remove-orphans`).
- `make re`: full reset, then start all.

If `SERVICE` is omitted, the target applies to all services.

## 1. Code-only change (`.ts`, `.js`, `.tsx`, etc.)
- Don’t rebuild.
- Keep containers running and let watchers reload.
- If needed: `make restart SERVICE=backend`.

## 2. Dependency change (`package.json` / lockfile)
- Usually no image rebuild in this setup.
- Restart service and reinstall deps:
```bash
make restart SERVICE=backend
docker compose -f srcs/docker-compose.yml exec backend npm install
```

## 3. Dockerfile / base image / system package change
- Rebuild required:
```bash
make rebuild SERVICE=<service>
```

## 3.1 Fresh test rebuild without pulling registry images
- Use this when you want new containers and freshly rebuilt local images, but do not want to re-pull images such as `postgres:18.3`:
```bash
make relocal
```

## 4. Compose file change (ports, env, volumes)
- Recreate affected service:
```bash
docker compose -f srcs/docker-compose.yml up -d --force-recreate <service>
```

## Prisma + Postgres (dev)
- Migrations are not auto-run at backend startup.
- After Prisma schema changes:
```bash
docker compose -f srcs/docker-compose.yml exec backend npx prisma migrate dev --name <change_name>
```
- Postgres shell (avoids `root` role error):
```bash
docker compose -f srcs/docker-compose.yml exec postgres psql -U concord -d backenddb
```

## Recommended day-to-day workflow
- `make`
- Edit code
- `make logs SERVICE=backend`
- Rebuild only when container definition changes.
