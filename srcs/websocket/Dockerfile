FROM node:22-alpine AS base
WORKDIR /app
COPY app/package*.json ./

FROM base AS dev
RUN npm i
COPY app/ ./
EXPOSE 3001
CMD ["npm", "run", "dev"]

FROM base AS prod
RUN npm ci --include=dev
COPY app/ ./
EXPOSE 3001
RUN npm run build
CMD ["npm", "run", "start"]
