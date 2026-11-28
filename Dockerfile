# restaurant-backend — shared single-tenant API image (build once, deploy many)
# Build:  docker build --build-arg APP_VERSION=1.0.0 -t restaurant-backend:1.0.0 .
# Run:    configure per restaurant via deploy/.env (see deploy/README.md)

FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ARG APP_VERSION=1.0.0
LABEL org.opencontainers.image.title="restaurant-backend" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.description="Shared restaurant management API"

ENV NODE_ENV=production \
    PORT=5000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder --chown=node:node /app/dist ./dist
RUN mkdir -p /app/uploads && chown -R node:node /app

USER node
EXPOSE 5000

HEALTHCHECK --interval=20s --timeout=5s --start-period=25s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||5000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# API:        node dist/server.js
# Owner seed: npm run seed:owner  (requires OWNER_* + MONGO_URI)
# Indexes:    npm run sync:indexes
CMD ["node", "dist/server.js"]
