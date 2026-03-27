FROM debian:trixie
RUN apt-get update && \
	apt-get install -y nginx openssl && \
	rm -f /etc/nginx/sites-enabled/default

RUN openssl req -x509 -nodes -days 365 \
	-newkey rsa:2048 \
	-keyout /etc/ssl/private/selfsigned.key \
	-out /etc/ssl/certs/selfsigned.crt \
	-subj "/CN=localhost"

CMD ["nginx", "-g", "daemon off;"]
