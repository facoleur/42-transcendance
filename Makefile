RM := rm -rf

NAME := concord
DOCKER_COMPOSE := docker compose -f srcs/docker-compose.yml -f srcs/docker-compose.override.yml
DOCKER_COMPOSE_PROD := docker compose -f srcs/docker-compose.yml -f srcs/docker-compose.prod.yml --env-file srcs/.env
SERVICE ?= # USAGE for rules with $(SERVICE): "make logs SERVICE=nginx"

.PHONY: all start stop clean fclean re build create up down recreate restart rebuild logs ps check prune \
        prod prod-build prod-down prod-logs prod-ps prod-restart prod-rebuild prod-prune

# ── Dev (default) ──────────────────────────────────────────
all: $(NAME)

$(NAME):
	$(DOCKER_COMPOSE) up --watch

build:
	$(DOCKER_COMPOSE) build $(SERVICE)

create:
	$(DOCKER_COMPOSE) create --build $(SERVICE)

up:
	$(DOCKER_COMPOSE) up --watch $(SERVICE)

down:
	$(DOCKER_COMPOSE) down $(SERVICE)

restart:
	$(DOCKER_COMPOSE) restart $(SERVICE)

recreate:
	$(DOCKER_COMPOSE) up -d --force-recreate $(SERVICE)

rebuild:
	$(DOCKER_COMPOSE) up --watch --build $(SERVICE)

logs:
	$(DOCKER_COMPOSE) logs -f $(SERVICE)

ps:
	$(DOCKER_COMPOSE) ps $(SERVICE)

check:
	$(DOCKER_COMPOSE) config > /dev/null
	@echo "docker-compose.yml syntax/config is valid"

start:
	$(DOCKER_COMPOSE) start $(SERVICE)

stop:
	$(DOCKER_COMPOSE) stop $(SERVICE)

clean:
	$(DOCKER_COMPOSE) down

fclean: clean
	$(DOCKER_COMPOSE) down -v --rmi all --remove-orphans

prune: clean
	$(DOCKER_COMPOSE) down -v --rmi local --remove-orphans

re: prune all

# ── Production ─────────────────────────────────────────────
prod:
	$(DOCKER_COMPOSE_PROD) up -d --build

prod-build:
	$(DOCKER_COMPOSE_PROD) build $(SERVICE)

prod-down:
	$(DOCKER_COMPOSE_PROD) down

prod-logs:
	$(DOCKER_COMPOSE_PROD) logs -f $(SERVICE)

prod-ps:
	$(DOCKER_COMPOSE_PROD) ps

prod-restart:
	$(DOCKER_COMPOSE_PROD) restart $(SERVICE)

prod-rebuild:
	$(DOCKER_COMPOSE_PROD) up -d --build $(SERVICE)

prod-prune:
	$(DOCKER_COMPOSE_PROD) down -v --rmi local --remove-orphans
