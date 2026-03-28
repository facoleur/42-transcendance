# #!/bin/bash

# set -e

# curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# source "$HOME/.nvm/nvm.sh"
# nvm install 24
# nvm use 24

# cd /app

# npm install --include=dev

# npx prisma generate

# if [ "$NODE_ENV" = "production" ]; then
#   npx prisma migrate deploy
#   exec npm run start
# else
#   npx prisma migrate dev --name auto
#   exec npm run dev
# fi



#!/bin/bash

set -e

cd /app

npm install --include=dev

npx prisma generate

if [ "$NODE_ENV" = "production" ]; then
  npx prisma migrate deploy
  exec npm run start
else
  npx prisma migrate dev --name auto
  exec npm run dev
fi
