# syntax=docker/dockerfile:1

# Next.js 16.3.0 requires Node >=20.9.0 (see node_modules/next/package.json "engines").
# Pinned to the node:20 major on Alpine for a small runtime image; sharp (used for image
# processing) ships musl-compatible binaries (@img/sharp-linuxmusl-x64), so Alpine works.
ARG NODE_VERSION=20-alpine

# ---------------------------------------------------------------------------
# Stage 1: deps — install dependencies only, isolated for layer caching.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2: builder — build the standalone production bundle.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# public/ is currently empty and therefore not guaranteed to survive as a
# tracked directory (git does not track empty dirs). Guarantee it exists so
# the runtime stage's COPY --from=builder /app/public never fails.
RUN mkdir -p ./public

# NEXT_PUBLIC_* variables are inlined into the client bundle at build time,
# not read at runtime — they MUST be passed as build args, not just as
# `environment:` in compose.yaml, or the client bundle will silently fall
# back to the defaults baked into src/lib/site.ts.
# NEXT_PUBLIC_INDEXABLE has no default here on purpose: an unset value makes
# IS_INDEXABLE false, so a bare `docker build` never opens the site to crawlers
# by accident. compose.yaml is what passes "true" for the real deployment.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_INDEXABLE
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_INDEXABLE=${NEXT_PUBLIC_INDEXABLE}
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3: runner — minimal production image, non-root, standalone server only.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

RUN apk add --no-cache curl \
    && addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Standalone output bundles only the server + the production node_modules it
# actually needs; the full node_modules from earlier stages is not carried over.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:3000/ || exit 1

CMD ["node", "server.js"]
