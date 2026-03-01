FROM debian:trixie
RUN apt update && apt install -y adminer php-cli

EXPOSE 8081


RUN rm -rf /var/www/html/* && cp /usr/share/adminer/adminer.php /var/www/html/index.php

CMD ["php", "-S", "0.0.0.0:8081", "-t", "/var/www/html"]