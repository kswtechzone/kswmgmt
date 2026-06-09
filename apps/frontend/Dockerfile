FROM node:18-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8 --activate

COPY pnpm-lock.yaml ./
COPY package.json ./
COPY turbo.json ./
COPY tsconfig.json ./

COPY apps/frontend/package.json ./apps/frontend/
COPY packages/ ./packages/

RUN pnpm install --frozen-lockfile

COPY apps/frontend/ ./apps/frontend/

ENV NEXT_PUBLIC_API_URL=http://localhost:4000
ENV NODE_ENV=production

RUN pnpm build --filter=@kswms/frontend

FROM node:18-alpine AS runner

WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/apps/frontend/public ./public
COPY --from=builder /app/apps/frontend/.next/standalone ./
COPY --from=builder /app/apps/frontend/.next/static ./.next/static

RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

CMD ["node", "server.js"]
