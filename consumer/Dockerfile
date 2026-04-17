# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json tsconfig.json ./
COPY consumer/package.json ./consumer/
COPY producer/package.json ./producer/
RUN npm ci

COPY consumer ./consumer
RUN npm run build -w @last-rain-tracker/consumer


FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY consumer/package.json ./consumer/
COPY producer/package.json ./producer/
RUN npm ci --omit=dev

COPY --from=build /app/consumer/dist ./consumer/dist

USER node
CMD ["node", "consumer/dist/index.js"]
