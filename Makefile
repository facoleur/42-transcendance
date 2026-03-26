RM := rm -rf

NAME := concord
DOCKER_COMPOSE := docker compose -f srcs/docker-compose.yml -f srcs/docker-compose.override.yml
DOCKER_COMPOSE_PROD := docker compose -f srcs/docker-compose.yml -f srcs/docker-compose.prod.yml --env-file srcs/.env
SERVICE ?= # USAGE for rules with $(SERVICE): "make logs SERVICE=nginx"

.PHONY: all start stop clean fclean re build create up down restart rebuild logs ps prune \
        prod prod-build prod-down prod-logs prod-ps prod-restart prod-rebuild prod-prune cert cert-renew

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
	$(DOCKER_COMPOSE) down

restart:
	$(DOCKER_COMPOSE) restart $(SERVICE)

rebuild:
	$(DOCKER_COMPOSE) up --watch --build $(SERVICE)

logs:
	$(DOCKER_COMPOSE) logs -f $(SERVICE)

ps:
	$(DOCKER_COMPOSE) ps

start:
	$(DOCKER_COMPOSE) start

stop:
	$(DOCKER_COMPOSE) stop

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

cert:
	$(DOCKER_COMPOSE_PROD) run --rm certbot certonly --webroot -w /var/www/certbot -d $(DOMAIN) --agree-tos --non-interactive --email $(EMAIL)
	$(DOCKER_COMPOSE_PROD) exec nginx nginx -s reload

cert-renew:
	$(DOCKER_COMPOSE_PROD) run --rm certbot renew
	$(DOCKER_COMPOSE_PROD) exec nginx nginx -s reload
