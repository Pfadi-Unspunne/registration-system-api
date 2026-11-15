# Stage 1: build
FROM node:26-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Stage 2: migrations (has the prisma CLI, schema, migrations and config)
FROM build AS migrate
CMD ["npx", "prisma", "migrate", "deploy", "--config", "prisma7.config.ts"]

# Stage 3: run
FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

COPY --from=build /app/dist ./dist

USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
