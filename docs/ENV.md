# KSWMS Environment Variables

## Application

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `PORT` | Backend server port | `4000` | No | `4000` |
| `NODE_ENV` | Environment mode | `development` | No | `production` |
| `FRONTEND_URL` | Frontend application URL | `http://localhost:3000` | Yes | `https://kswms.cloud` |
| `BACKEND_URL` | Backend API URL | `http://localhost:4000` | No | `https://api.kswms.cloud` |
| `LOG_LEVEL` | Logging verbosity | `info` | No | `debug` |
| `LOG_MAX_FILES` | Maximum log files to keep | `30` | No | `30` |
| `LOG_MAX_SIZE` | Maximum log file size | `10m` | No | `10m` |

## Database

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/kswms` | Yes | `postgresql://kswms:password@db.example.com:5432/kswms` |

**Format**: `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`

## Redis

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `REDIS_HOST` | Redis server host | `localhost` | Yes | `redis.example.com` |
| `REDIS_PORT` | Redis server port | `6379` | No | `6379` |
| `REDIS_PASSWORD` | Redis password | _(empty)_ | No | `redis-password` |

## JWT

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | `super-secret-access-key-change-in-production` | **Yes** | `openssl rand -base64 32` |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | `super-secret-refresh-key-change-in-production` | **Yes** | `openssl rand -base64 32` |
| `JWT_ACCESS_EXPIRES_IN` | Access token expiry duration | `15m` | No | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry duration | `7d` | No | `7d` |

**Security**: Generate strong secrets in production:
```bash
openssl rand -base64 32
```

## SMTP (Email)

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` | Yes | `smtp.sendgrid.net` |
| `SMTP_PORT` | SMTP server port | `587` | No | `465` |
| `SMTP_SECURE` | Use SSL/TLS | `false` | No | `true` |
| `SMTP_USER` | SMTP authentication username | _(empty)_ | Yes | `noreply@kswms.cloud` |
| `SMTP_PASS` | SMTP password or app password | _(empty)_ | Yes | `your-app-password` |
| `SMTP_FROM_NAME` | From name for outgoing emails | `KSWMS` | No | `KSWMS Support` |
| `SMTP_FROM_EMAIL` | From email address | `noreply@kswms.com` | No | `noreply@kswms.cloud` |

**Gmail App Passwords**: If using Gmail SMTP, generate an app-specific password at https://myaccount.google.com/apppasswords.

## OTP

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `OTP_LENGTH` | Number of digits in OTP | `6` | No | `6` |
| `OTP_TTL` | OTP validity in seconds | `300` | No | `300` |
| `OTP_MAX_ATTEMPTS` | Maximum verification attempts | `5` | No | `5` |
| `OTP_RESEND_COOLDOWN` | Seconds before resend allowed | `60` | No | `60` |

## Cookie

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `COOKIE_SECRET` | Secret for signing cookies | `super-cookie-secret` | **Yes** | `openssl rand -base64 32` |
| `COOKIE_SECURE` | Set Secure flag on cookies | `true` in production | Auto | — |

## Frontend

| Variable | Description | Default | Required | Example |
|----------|-------------|---------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL for frontend client | `http://localhost:4000` | Yes | `https://api.kswms.cloud` |
| `NEXT_PUBLIC_APP_URL` | Frontend application URL | — | Yes | `https://kswms.cloud` |

**Note**: Frontend env variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

## Rate Limiting

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `THROTTLE_SHORT_TTL` | Short throttle window (ms) | `1000` | No |
| `THROTTLE_SHORT_LIMIT` | Short throttle max requests | `10` | No |
| `THROTTLE_MEDIUM_TTL` | Medium throttle window (ms) | `10000` | No |
| `THROTTLE_MEDIUM_LIMIT` | Medium throttle max requests | `50` | No |
| `THROTTLE_LONG_TTL` | Long throttle window (ms) | `60000` | No |
| `THROTTLE_LONG_LIMIT` | Long throttle max requests | `100` | No |

## Example .env File

```bash
# Application
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://kswms.cloud
BACKEND_URL=https://api.kswms.cloud

# Database
DATABASE_URL=postgresql://kswms:strongpassword@localhost:5432/kswms

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT (generate via: openssl rand -base64 32)
JWT_ACCESS_SECRET=your-generated-access-secret
JWT_REFRESH_SECRET=your-generated-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@kswms.cloud
SMTP_PASS=your-gmail-app-password
SMTP_FROM_NAME=KSWMS
SMTP_FROM_EMAIL=noreply@kswms.cloud

# OTP
OTP_LENGTH=6
OTP_TTL=300
OTP_MAX_ATTEMPTS=5
OTP_RESEND_COOLDOWN=60

# Cookie
COOKIE_SECRET=your-cookie-secret

# Logging
LOG_LEVEL=info
LOG_MAX_FILES=30
LOG_MAX_SIZE=10m

# Frontend (Next.js)
NEXT_PUBLIC_API_URL=https://api.kswms.cloud
NEXT_PUBLIC_APP_URL=https://kswms.cloud
```
