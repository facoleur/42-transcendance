#!/bin/bash

set -e

curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source "$HOME/.nvm/nvm.sh" 
nvm install 24 
nvm use 24

cd /app

npm install

npx prisma generate

npm run build

# npx prisma migrate reset --force --schema=./prisma/schema.prisma

# npx prisma migrate deploy  (prod)

npx prisma migrate dev --name auto  #(dev)


exec npm run dev