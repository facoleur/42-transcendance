FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dev
RUN npm i
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM base AS prod
ARG NEXT_PUBLIC_BASE_URL
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL
RUN npm i
COPY . .
EXPOSE 3000
RUN npm run build
CMD ["npm", "run", "start"]


