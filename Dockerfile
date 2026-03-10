# ---- Stage 1: Install dependencies ----
FROM node:22-alpine AS deps

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY stmp-t-back/package.json stmp-t-back/pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

# ---- Stage 2: Build ----
FROM node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY stmp-t-back/ ./

RUN pnpm run build

# ---- Stage 3: Production ----
FROM node:22-alpine AS production

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY stmp-t-back/package.json ./

ENV NODE_ENV=production
ENV PORT=3000
ENV MONGODB_URI=mongodb+srv://stmp-t:Aa654321@cluster0.taf3j.mongodb.net/stmp-t

EXPOSE 3000

CMD ["node", "dist/src/main"]
