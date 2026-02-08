# Base image
FROM oven/bun:1.1.8 AS base
WORKDIR /app

# Dependencies layer
FROM base AS deps

# Copy only dependency files first for better caching
COPY package.json bun.lockb ./

# Install dependencies (including dev deps for build)
RUN bun install --frozen-lockfile

# Build layer
FROM base AS builder

WORKDIR /app

# Copy installed deps
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Build Next.js app
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# Production runtime
FROM oven/bun:1.1.8-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy only necessary files from build
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

# Expose Next.js port
EXPOSE 3000

# Run Next.js in production
CMD ["bun", "run", "start"]
