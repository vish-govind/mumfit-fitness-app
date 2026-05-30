# Build stage
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN apk upgrade --no-cache
RUN npm ci
COPY . .
RUN npm run build

# Run stage
FROM nginxinc/nginx-unprivileged:stable-alpine

USER root
RUN apk upgrade --no-cache
USER 101

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
