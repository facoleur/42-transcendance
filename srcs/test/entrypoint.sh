#!/bin/bash

set -e

curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source "$HOME/.nvm/nvm.sh" 
nvm install 24 
nvm use 24

cd /app

npm install

exec npm run test