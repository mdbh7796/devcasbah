# ── Shared base: system dependencies for every stage ──
FROM node:24-bookworm-slim AS base
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# ── Build stage: full deps (including Prisma CLI) + generated client ──
FROM base AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY prisma ./prisma
RUN npx prisma generate

# ── One-shot migrator: applies migrations + seed, then exits ──
FROM base AS migrator
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/package*.json ./
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --chown=node:node migrate.sh ./
RUN chmod +x ./migrate.sh
USER node
CMD ["./migrate.sh"]

# ── Production dependencies only (no Prisma CLI) ──
FROM base AS prod-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
  && npm cache clean --force

# ── Runtime API image ──
FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --chown=node:node src ./src
USER node
EXPOSE 4000
CMD ["node", "src/index.js"]
