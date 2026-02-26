#!/bin/bash

set -e

cd /app

if [ ! -d node_modules ] || [ ! -x node_modules/.bin/ts-node-dev ]; then
  npm ci --include=dev
fi

if [ ! -d src/generated/prisma ] || [ "${FORCE_PRISMA_GENERATE:-0}" = "1" ]; then
  npx prisma generate
fi

exec npm run dev
