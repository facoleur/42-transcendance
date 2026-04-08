set -e

cd /app

npm install --include=dev

npx prisma generate


npx prisma migrate dev --name auto
exec npm run dev
