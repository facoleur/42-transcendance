
FROM debian

WORKDIR /app

RUN apt update && apt install -y curl


# COPY app/ ./
COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh


EXPOSE 3000

CMD ["/entrypoint.sh"]

