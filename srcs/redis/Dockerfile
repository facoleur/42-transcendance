FROM debian:trixie

RUN apt-get update && apt-get install -y redis

CMD [ "redis-server", "--bind", "0.0.0.0", "--protected-mode", "no" ]
