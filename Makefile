RM := rm -rf
NAME := concord
ENV = set -a && . srcs/.env && set +a
export DOCKER_UID := $(shell id -u)
DOCKER_COMPOSE := $(ENV) && docker compose -f srcs/docker-compose.yml
SERVICE ?= # Usage: "make logs SERVICE=nginx"

.PHONY: all start stop clean fclean re build create up down recreate restart rebuild logs ps check prune relocal

all: $(NAME)

env:
	@srcs/gen_env.sh

$(NAME): srcs/.env
	$(DOCKER_COMPOSE) up --watch

build:
	$(DOCKER_COMPOSE) build $(SERVICE)

create:
	$(DOCKER_COMPOSE) create --build $(SERVICE)

up:
	$(DOCKER_COMPOSE) up --watch $(SERVICE)

down:
	$(DOCKER_COMPOSE) down $(SERVICE) --remove-orphans

restart:
	$(DOCKER_COMPOSE) restart $(SERVICE)

recreate:
	$(DOCKER_COMPOSE) up -d --force-recreate $(SERVICE)

rebuild:
	$(DOCKER_COMPOSE) up --watch --build $(SERVICE)

logs:
	$(DOCKER_COMPOSE) logs -f $(SERVICE)

exec:
	$(DOCKER_COMPOSE) exec -it $(SERVICE) sh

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

relocal:
	$(DOCKER_COMPOSE) down -v --rmi local --remove-orphans
	$(DOCKER_COMPOSE) up --watch --build --pull never $(SERVICE)

re: prune all
