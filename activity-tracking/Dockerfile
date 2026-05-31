FROM node:22-alpine

RUN apk upgrade --no-cache

WORKDIR /app

COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 5300
CMD ["node", "server.js"]
