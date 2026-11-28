FROM node:24-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci
COPY tsconfig.base.json ./
COPY apps/api apps/api
RUN npm run db:generate && npm run build --workspace @itsm/api && npm prune --omit=dev
FROM node:24-bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/package.json ./package.json
COPY scripts/create-admin.mjs ./scripts/create-admin.mjs
RUN mkdir -p /app/storage/uploads && chown -R node:node /app/storage
USER node
WORKDIR /app/apps/api
ENV HOST=0.0.0.0 PORT=3001 UPLOAD_DIR=/app/storage/uploads
EXPOSE 3001
CMD ["node","dist/main.js"]
