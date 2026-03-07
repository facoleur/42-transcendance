
FROM debian

WORKDIR /app

RUN apt update && apt install -y curl


COPY app/ ./
COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh


EXPOSE 3002

ENTRYPOINT ["/entrypoint.sh"]
