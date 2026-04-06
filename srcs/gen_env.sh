#!/bin/sh
# Generates srcs/.env from srcs/.env.example with secure random passwords.
# Only runs if srcs/.env does not already exist.

ENV_FILE="$(dirname "$0")/.env"
EXAMPLE_FILE="$(dirname "$0")/.env.example"

if [ -f "$ENV_FILE" ]; then
	echo ".env already exists, skipping generation."
	exit 0
fi

gen() { openssl rand -base64 24 | tr -d '/+=\n'; }

KC_ADMIN=$(gen)
KC_DB=$(gen)
CS=$(gen)
BACK_DB=$(gen)
PG=$(gen)
GF=$(gen)

sed \
	-e "s|KC_BOOTSTRAP_ADMIN_PASSWORD=.*|KC_BOOTSTRAP_ADMIN_PASSWORD=$KC_ADMIN|" \
	-e "s|KC_DB_PASSWORD=.*|KC_DB_PASSWORD=$KC_DB|" \
	-e "s|CLIENT_SECRET=.*|CLIENT_SECRET=$CS|" \
	-e "s|BACKEND_DB_PASSWORD=.*|BACKEND_DB_PASSWORD=$BACK_DB|" \
	-e "s|DATABASE_URL=.*|DATABASE_URL=postgresql://concord:$BACK_DB@postgres:5432/backenddb|" \
	-e "s|POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$PG|" \
	-e "s|GF_SECURITY_ADMIN_PASSWORD=.*|GF_SECURITY_ADMIN_PASSWORD=$GF|" \
	"$EXAMPLE_FILE" > "$ENV_FILE"

echo ".env generated with secure passwords."
