# KSWMS CI/CD

## Overview

KSWMS uses **GitHub Actions** for continuous integration and deployment. Workflows are defined in `infra/github-actions/`.

## CI Workflow

**File**: `infra/github-actions/ci.yml`
**Trigger**: Push to `main`/`develop`, PR to `main`

```yaml
name: CI
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm lint

  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: kswms
          POSTGRES_PASSWORD: kswms
          POSTGRES_DB: kswms
        ports: [5432:5432]
      redis:
        image: redis:7-alpine
        ports: [6379:6379]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm db:generate
      - run: pnpm test
```

### Jobs

| Job | Runs | Dependencies |
|-----|------|-------------|
| `lint` | ESLint across all packages | None |
| `test` | Jest unit + integration tests | PostgreSQL, Redis containers |

### Services
- **PostgreSQL 16**: Used by integration tests
- **Redis 7**: Used by BullMQ queue tests

## Deploy Workflow

**File**: `infra/github-actions/deploy.yml`
**Trigger**: Push to `main`

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    name: Deploy Backend
    runs-on: ubuntu-latest
    if: github.repository == 'kswms/kswms'
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm build --filter=@kswms/backend

      - name: Deploy via SCP
        uses: appleboy/scp-action@v0.1.4
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_KEY }}
          source: "apps/backend/dist/,apps/backend/package.json,apps/backend/prisma/"
          target: "/var/www/kswms"

      - name: Install deps & restart
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_KEY }}
          script: |
            cd /var/www/kswms/apps/backend
            pnpm install --prod
            npx prisma generate
            pm2 restart kswms-backend

  deploy-frontend:
    name: Deploy Frontend
    runs-on: ubuntu-latest
    if: github.repository == 'kswms/kswms'
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
      - run: pnpm install
      - run: pnpm build --filter=@kswms/frontend

      - name: Deploy via SCP
        uses: appleboy/scp-action@v0.1.4
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_KEY }}
          source: "apps/frontend/.next/**,apps/frontend/public/,apps/frontend/package.json"
          target: "/var/www/kswms"

      - name: Restart PM2
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_KEY }}
          script: |
            cd /var/www/kswms/apps/frontend
            pnpm install --prod
            pm2 restart kswms-frontend
```

### Deploy Jobs

| Job | Artifacts | Deploy Target | Post-Deploy |
|-----|-----------|---------------|-------------|
| `deploy-backend` | `dist/`, `package.json`, `prisma/` | `/var/www/kswms/apps/backend` | `pnpm install --prod`, `prisma generate`, `pm2 restart` |
| `deploy-frontend` | `.next/`, `public/`, `package.json` | `/var/www/kswms/apps/frontend` | `pnpm install --prod`, `pm2 restart` |

### Deploy Strategy

1. **Build** on GitHub runner
2. **Transfer** via SCP to production server
3. **Install** production dependencies
4. **Generate** Prisma client
5. **Restart** PM2 processes

## Environment Secrets

The following secrets must be configured in GitHub repository settings (`Settings > Secrets and variables > Actions`):

| Secret | Description | Used By |
|--------|-------------|---------|
| `DEPLOY_HOST` | Production server hostname/IP | Deploy workflow |
| `DEPLOY_USER` | SSH username for deployment | Deploy workflow |
| `DEPLOY_KEY` | SSH private key (base64) | Deploy workflow |
| `DATABASE_URL` | Production database URL | Test workflow |
| `JWT_SECRET` | JWT signing secret | Test workflow |

### Setting up SSH Key

```bash
# Generate a deploy key
ssh-keygen -t ed25519 -C "github-actions@kswms" -f deploy_key

# Add public key to server's authorized_keys
cat deploy_key.pub >> ~/.ssh/authorized_keys

# Add private key to GitHub secrets as DEPLOY_KEY
cat deploy_key | base64
```

## Workflow Status Badges

Add to README:
```markdown
[![CI](https://github.com/kswms/kswms/actions/workflows/ci.yml/badge.svg)](https://github.com/kswms/kswms/actions/workflows/ci.yml)
[![Deploy](https://github.com/kswms/kswms/actions/workflows/deploy.yml/badge.svg)](https://github.com/kswms/kswms/actions/workflows/deploy.yml)
```

## Local CI Simulation

```bash
# Run lint locally
pnpm ci:lint

# Run tests locally (requires Postgres + Redis)
pnpm ci:test
```
