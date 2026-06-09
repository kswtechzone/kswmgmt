# KSWMS Deployment Guide

## Prerequisites

- **Server**: Ubuntu 22.04+ (or any Linux distribution)
- **CPU**: 2+ cores
- **RAM**: 4GB+ (8GB recommended)
- **Storage**: 20GB+ SSD
- **Domain**: `kswms.cloud` (or your domain) with DNS pointed to server
- **Installed**:
  - Docker & Docker Compose (for containerized deployment)
  - Node.js >= 18 (for PM2 deployment)
  - pnpm >= 8
  - Nginx
  - PM2 (`npm install -g pm2`)
  - Certbot (for SSL)

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/kswms/kswms.git /var/www/kswms
cd /var/www/kswms
pnpm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with production values:
# - Generate strong JWT secrets
# - Set production database URL
# - Configure SMTP credentials
# - Set NODE_ENV=production
```

### 3. Database Setup

```bash
# Install PostgreSQL 16
sudo apt install postgresql-16

# Create database and user
sudo -u postgres psql -c "CREATE USER kswms WITH PASSWORD 'strong-password';"
sudo -u postgres psql -c "CREATE DATABASE kswms OWNER kswms;"

# Run migrations
pnpm db:migrate

# Seed data (optional)
pnpm db:seed
```

### 4. Redis Setup

```bash
sudo apt install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

## Docker Deployment (Single Server)

### Using Docker Compose

```bash
# Start all services
pnpm docker:prod

# Or directly
docker compose -f infra/docker/docker-compose.prod.yml up -d
```

### Services

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| PostgreSQL | postgres:16-alpine | 5432 | Database |
| Redis | redis:7-alpine | 6379 | Cache + Queue |
| Backend | Custom Dockerfile | 4000 | NestJS API |
| Frontend | Custom Dockerfile | 3000 | Next.js app |
| Nginx | nginx:alpine | 80/443 | Reverse proxy |

### Volumes

- `postgres-data` — Persistent database storage
- `redis-data` — Persistent Redis storage

## Production Deployment Steps

### 1. Build Application

```bash
# Build all packages
pnpm build

# Or build individual apps
pnpm build --filter=@kswms/backend
pnpm build --filter=@kswms/frontend
```

### 2. Database Migration

```bash
npx prisma migrate deploy
```

### 3. Start with PM2

```bash
# Start backend
pm2 start infra/pm2/ecosystem.config.js --only kswms-backend

# Start frontend
pm2 start infra/pm2/ecosystem.config.js --only kswms-frontend

# Save PM2 process list
pm2 save

# Set PM2 to start on boot
pm2 startup
```

## PM2 Management

### Ecosystem Config (`infra/pm2/ecosystem.config.js`)

| App | Mode | Instances | Port | Memory Limit |
|-----|------|-----------|------|-------------|
| kswms-backend | cluster | max (CPU count) | 4000 | 1GB |
| kswms-frontend | fork | 1 | 3000 | 1GB |

### Common Commands

```bash
# Monitor
pm2 monit
pm2 logs
pm2 status

# Restart
pm2 restart kswms-backend
pm2 restart kswms-frontend

# Stop
pm2 stop kswms-backend
pm2 stop kswms-frontend

# Reload (zero-downtime)
pm2 reload kswms-backend
```

## Nginx Setup with SSL

### 1. Install Nginx

```bash
sudo apt install nginx
```

### 2. Copy Configuration

```bash
sudo cp infra/nginx/nginx.conf /etc/nginx/nginx.conf
sudo cp infra/nginx/sites/kswms.conf /etc/nginx/sites-enabled/kswms.conf
sudo cp infra/nginx/sites/api.kswms.conf /etc/nginx/sites-enabled/api.kswms.conf
```

### 3. Obtain SSL Certificate

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d kswms.cloud -d www.kswms.cloud
sudo certbot --nginx -d api.kswms.cloud
```

For wildcard certificates:
```bash
sudo certbot certonly --manual --preferred-challenges dns -d *.kswms.cloud -d kswms.cloud
```

### 4. Test and Reload

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Domain Configuration

### DNS Records

| Type | Name | Value |
|------|------|-------|
| A | `@` | Server IP |
| A | `www` | Server IP |
| A | `api` | Server IP |
| A | `*` | Server IP (for tenant subdomains) |

### Nginx Server Blocks

| Domain | Purpose | Upstream |
|--------|---------|----------|
| `kswms.cloud` | Marketing site + dashboard | frontend:3000 |
| `api.kswms.cloud` | API server | backend:4000 |
| `*.kswms.cloud` | Tenant-specific sites | frontend:3000 |

## Database Migration

### Production Migrations

```bash
# Generate migration (development)
pnpm db:migrate

# Apply to production
npx prisma migrate deploy

# Check migration status
npx prisma migrate status

# Rollback if needed
npx prisma migrate resolve --rolled-back <migration-name>
```

### Backup Strategy

```bash
# Automated daily backup via cron
0 2 * * * pg_dump -U kswms kswms > /backups/kswms-$(date +\%Y\%m\%d).sql

# Keep last 30 days
0 3 * * * find /backups -name "kswms-*.sql" -mtime +30 -delete

# Backup to S3 (optional)
aws s3 sync /backups s3://kswms-backups/
```

### Restore

```bash
# Restore from backup
psql -U kswms kswms < /backups/kswms-20240101.sql
```

## Monitoring

### Health Checks

- Backend: `GET /api/v1/health` (if implemented)
- Frontend: Monitor via Nginx access logs
- Database: `pg_isready`
- Redis: `redis-cli ping`

### Logging

| Service | Log Location |
|---------|-------------|
| Backend | `logs/backend/` |
| Frontend | `logs/frontend/` |
| Nginx | `/var/log/nginx/` |
| PostgreSQL | `/var/log/postgresql/` |

### System Monitoring

```bash
# Disk usage
df -h

# Memory usage
free -m

# Process monitoring
pm2 monit

# Docker logs (if using Docker)
docker logs kswms-backend
docker logs kswms-frontend
```

## Update Procedure

```bash
# 1. Pull latest code
cd /var/www/kswms
git pull origin main

# 2. Install dependencies
pnpm install

# 3. Run new migrations
npx prisma migrate deploy

# 4. Build
pnpm build

# 5. Restart services
pm2 restart kswms-backend
pm2 restart kswms-frontend

# 6. Verify health
pm2 status
curl http://localhost:4000/api/v1/auth/me
```

## Troubleshooting

| Issue | Check |
|-------|-------|
| Backend won't start | Check logs: `pm2 logs kswms-backend` |
| Database connection | Verify `DATABASE_URL`, PostgreSQL is running |
| Redis connection | Verify `REDIS_HOST`, `REDIS_PORT`, Redis is running |
| 502 Bad Gateway | Check upstream services are running, Nginx config |
| SSL certificate | Check expiry: `certbot certificates` |
| High memory | Check PM2 memory limit, add swap |
| Slow queries | Check PostgreSQL slow query log, add indexes |
