FROM node:22
WORKDIR /app

COPY app/package*.json ./
RUN npm ci --include=dev

COPY app/ ./

RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start"]
