FROM node:22
WORKDIR /app

COPY app/package*.json ./
RUN npm ci

COPY app/ ./

EXPOSE 3010
CMD ["npm", "run", "dev"]
