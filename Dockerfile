FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY client ./client
COPY scripts/build-pwa.mjs scripts/service-worker.js ./scripts/
COPY server ./server
COPY data/catalog.json data/ingredients.json ./data/
COPY data/blog ./data/blog
RUN npm run build && npm prune --omit=dev --no-audit --no-fund \
    && rm -rf client/.next/cache

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/client/.next ./client/.next
COPY --from=build /app/client/public ./client/public
COPY client/next.config.mjs ./client/
COPY package.json ./
COPY scripts/run.mjs ./scripts/
COPY server/schema.sql ./server/
COPY data/catalog.json ./data/
USER node
EXPOSE 3000
CMD ["node", "scripts/run.mjs", "start", "--hostname", "0.0.0.0", "--port", "3000"]
