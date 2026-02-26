# **************************************************************************** #
#                                                                              #
#                                                         :::      ::::::::    #
#    Makefile                                           :+:      :+:    :+:    #
#                                                     +:+ +:+         +:+      #
#    By: francis <francis@student.42.fr>            +#+  +:+       +#+         #
#                                                 +#+#+#+#+#+   +#+            #
#    Created: 2025/02/10 15:00:54 by coffor            #+#    #+#              #
#    Updated: 2026/02/26 19:06:03 by francis          ###   ########.fr        #
#                                                                              #
# **************************************************************************** #

RM := rm -rf

NAME := concord
DOCKER_COMPOSE := docker compose -f srcs/docker-compose.yml
SERVICE ?=

.PHONY: all start stop clean fclean re buildprogress build create up upprogress down restart rebuild logs ps

all: $(NAME)

$(NAME):
	$(DOCKER_COMPOSE) up -d

build:
	$(DOCKER_COMPOSE) build $(SERVICE)

create:
	$(DOCKER_COMPOSE) create --build $(SERVICE)

up:
	$(DOCKER_COMPOSE) up -d $(SERVICE)

upprogress:
	$(DOCKER_COMPOSE) up $(SERVICE)

down:
	$(DOCKER_COMPOSE) down

restart:
	$(DOCKER_COMPOSE) restart $(SERVICE)

rebuild:
	$(DOCKER_COMPOSE) up -d --build $(SERVICE)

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

re: fclean all
