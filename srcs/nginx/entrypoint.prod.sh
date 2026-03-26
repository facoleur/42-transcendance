#!/bin/sh
set -e

# Replace DOMAIN_PLACEHOLDER in nginx config
sed "s/DOMAIN_PLACEHOLDER/$DOMAIN/g" /etc/nginx/templates/default.prod.conf > /etc/nginx/conf.d/default.conf

# If no Let's Encrypt cert yet, create a temporary self-signed one
# so nginx can start and serve ACME challenges on port 80
CERT_DIR="/etc/letsencrypt/live/$DOMAIN"
if [ ! -f "$CERT_DIR/fullchain.pem" ]; then
    mkdir -p "$CERT_DIR"
    openssl req -x509 -nodes -days 1 \
        -newkey rsa:2048 \
        -keyout "$CERT_DIR/privkey.pem" \
        -out "$CERT_DIR/fullchain.pem" \
        -subj "/CN=$DOMAIN"
    echo "[nginx] Temporary self-signed cert created. Run: make cert to get a real one."
fi

exec nginx -g "daemon off;"
