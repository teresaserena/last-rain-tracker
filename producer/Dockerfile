# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
COPY consumer/package.json ./consumer/
COPY producer/package.json ./producer/
RUN npm ci

COPY producer ./producer
RUN npm run build -w @last-rain-tracker/producer


FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY consumer/package.json ./consumer/
COPY producer/package.json ./producer/
RUN npm ci --omit=dev

COPY --from=build /app/producer/dist ./producer/dist

USER node
CMD ["node", "producer/dist/index.js"]
