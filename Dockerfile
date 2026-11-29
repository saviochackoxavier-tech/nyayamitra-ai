# syntax=docker/dockerfile:1
#
# NyayaMitra AI - production web image.
# Multi-stage: dependencies -> build -> minimal non-root runtime.
# Builds and boots with no secret: NEXT_PUBLIC_* values are public, and the
# Django engine generates an ephemeral key if none is supplied.
#
#   docker build -t nyayamitra-web .
#   docker run --rm -p 3000:3000 nyayamitra-web

FROM oven/bun:1-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Public build-time configuration (never secrets).
ARG NEXT_PUBLIC_APP_URL="http://localhost:3000"
ARG NEXT_PUBLIC_API_BASE_URL=""
ARG NEXT_PUBLIC_STATUTE_SNAPSHOT="2026-11-29"
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_STATUTE_SNAPSHOT=$NEXT_PUBLIC_STATUTE_SNAPSHOT

COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock tsconfig.json next.config.mjs postcss.config.mjs tailwind.config.ts ./
COPY scripts ./scripts
# Icons are generated deterministically; no binary asset download required.
RUN bun run icons
COPY public ./public
COPY src ./src
RUN bun run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ > /dev/null || exit 1

CMD ["node", "server.js"]
