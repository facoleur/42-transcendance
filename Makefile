RM := rm -rf

NAME := concord
DOCKER_COMPOSE := docker compose -f srcs/docker-compose.yml
SERVICE ?= # USAGE for rules with $(SERVICE): "make logs SERVICE=nginx"

.PHONY: all start stop clean fclean re build create up down restart recreate rebuild logs ps check

all: $(NAME)

$(NAME):
	$(DOCKER_COMPOSE) up --watch

build:
	$(DOCKER_COMPOSE) build $(SERVICE)

create:
	$(DOCKER_COMPOSE) create --build $(SERVICE)

up:
	$(DOCKER_COMPOSE) up $(SERVICE)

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

re: fclean all
