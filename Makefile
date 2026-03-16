RM := rm -rf

NAME := concord
DOCKER_COMPOSE := docker compose -f srcs/docker-compose.yml
SERVICE ?= # USAGE for rules with $(SERVICE): "make logs SERVICE=nginx"

.PHONY: all start stop clean fclean re build create up down restart rebuild logs ps prune

all: $(NAME)

$(NAME):
	$(DOCKER_COMPOSE) up --watch

build:
	$(DOCKER_COMPOSE) build $(SERVICE)

create:
	$(DOCKER_COMPOSE) create --build $(SERVICE)

up:
	$(DOCKER_COMPOSE) up --watch  $(SERVICE)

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
