# KSWMS Security

## Overview

KSWMS implements multiple layers of security: HTTP headers, authentication guards, rate limiting, input validation, and secure data handling. This document covers all security measures implemented in the platform.

## Helmet Middleware

The backend uses `helmet` to set secure HTTP headers:

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Frame-Options` | `SAMEORIGIN` | Prevents clickjacking |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME type sniffing |
| `X-XSS-Protection` | `1; mode=block` | Enables XSS filter |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Controls referrer info |
| `Strict-Transport-Security` | Set by Helmet | Enforces HTTPS |
| `Content-Security-Policy` | Set by Helmet | Prevents XSS injections |

These are set in `src/main.ts`:
```typescript
app.use(helmet());
```

## CORS Configuration

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id'],
});
```

- **Restricted origin**: Only the configured frontend URL is allowed
- **Credentials**: Enabled for cookie-based auth
- **Custom header**: `x-tenant-id` allowed for tenant resolution

## CSRF Protection

- Cookie `SameSite` is set to `Strict` in production, `Lax` in development
- Additional CSRF tokens can be added via `csurf` middleware (included in dependencies)
- State-changing requests require JWT authentication (Bearer token or HTTP-only cookie)

## Rate Limiting

### Application Level (NestJS ThrottlerModule)

| Tier | Window | Max Requests | Use Case |
|------|--------|-------------|----------|
| Short | 1 second | 10 | General API |
| Medium | 10 seconds | 50 | Page navigation |
| Long | 60 seconds | 100 | Data exports |

### Nginx Level

```nginx
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/s;
limit_req_zone $binary_remote_addr zone=api:10m rate=100r/s;
```

| Zone | Rate | Applied To |
|------|------|------------|
| `auth` | 5 requests/second | Login, register, forgot-password endpoints |
| `api` | 100 requests/second | All other API endpoints |

## Password Hashing

| Algorithm | Rounds | Library |
|-----------|--------|---------|
| bcrypt | 12 | `bcrypt` npm package |

- 12 salt rounds (~250ms per hash) — balances security and performance
- Used for: user passwords, password reset tokens
- Never store plaintext passwords

```typescript
const passwordHash = await bcrypt.hash(dto.password, 12);
const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
```

## JWT Security

| Measure | Implementation |
|---------|---------------|
| **Algorithm** | HS256 (HMAC with SHA-256) |
| **Secret strength** | 256-bit random keys (generate via `openssl rand -base64 32`) |
| **Separate secrets** | Different secrets for access and refresh tokens |
| **Short expiry** | Access token: 15 minutes |
| **Token rotation** | Refresh token invalidated on each use |
| **Extraction** | HTTP-only cookies preferred over localStorage |

### Extraction Priority
1. `access_token` cookie (HTTP-only, not accessible to JavaScript)
2. `Authorization: Bearer <token>` header (for mobile/API clients)

## OTP Brute Force Prevention

| Measure | Value |
|---------|-------|
| **Max attempts** | 5 per code |
| **Code TTL** | 300 seconds (5 minutes) |
| **Resend cooldown** | 60 seconds |
| **Auto-invalidation** | OTP marked invalid after max attempts exceeded |

```typescript
// OTP verification logic
if (recentAttempts && recentAttempts.attempts >= recentAttempts.maxAttempts - 1) {
  await this.prisma.otpCode.update({
    where: { id: recentAttempts.id },
    data: { isValid: false },
  });
  throw new BadRequestException('Maximum OTP attempts exceeded. Request a new code.');
}
```

## Tenant Isolation

- **Row-level security**: All tenant-scoped queries filtered by `tenantId`
- **Middleware-enforced**: Tenant resolved before controller logic executes
- **JWT-embedded**: `tenantId` embedded in token, validated on each request
- **No cross-tenant access**: No mechanism to read another tenant's data
- **Unique constraints scoped**: Role slug and setting key unique per tenant

## SQL Injection Prevention

- **ORM protection**: All queries use Prisma ORM (parameterized queries)
- **No raw SQL**: Raw queries are avoided; if necessary, use parameterized inputs
- **Input validation**: `ValidationPipe` with `whitelist: true` strips unknown fields

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,         // Strip unknown properties
    forbidNonWhitelisted: true, // Throw on unknown properties
    transform: true,            // Auto-transform types
  }),
);
```

## XSS Protection

- **Helmet** sets XSS-related headers
- **React/Next.js** auto-escapes output in JSX (no `dangerouslySetInnerHTML`)
- **Cookie attributes**: HTTP-only, Secure, SameSite
- **Input validation**: `class-validator` decorators on all DTOs

## Cookie Security

```typescript
res.cookie('access_token', accessToken, {
  httpOnly: true,                     // Not accessible to JavaScript
  secure: isProduction,               // HTTPS only in production
  sameSite: isProduction ? 'strict' : 'lax',
  maxAge: 15 * 60 * 1000,            // 15 minutes
  path: '/',
});
```

| Attribute | Development | Production |
|-----------|-------------|------------|
| `httpOnly` | `true` | `true` |
| `secure` | `false` | `true` |
| `sameSite` | `lax` | `strict` |

## Additional Security Measures

### Input Validation
- All DTOs validated with `class-validator` decorators
- `@IsEmail()` for email fields
- `@MinLength(8)`, `@MaxLength(128)` for passwords
- `@MaxLength(50)` for name fields
- `@IsUUID()` for ID parameters via `ParseUUIDPipe`

### Account Protection
- Suspended/blocked accounts cannot log in
- Password reset invalidates all existing sessions
- Email enumeration prevented (same response whether email exists)

### Nginx Security Headers
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

### SSL/TLS
```nginx
ssl_protocols TLSv1.2 TLSv1.3;
ssl_prefer_server_ciphers on;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:...;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
```

## Security Checklist

- [ ] Use strong JWT secrets (256-bit random)
- [ ] Use strong cookie secret
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS to specific frontend domain only
- [ ] Rate limit auth endpoints aggressively
- [ ] Monitor audit logs for suspicious activity
- [ ] Regular database backups
- [ ] Keep dependencies updated (`pnpm audit`)
- [ ] Rotate SMTP credentials periodically
- [ ] Validate all user input server-side
- [ ] Never expose stack traces in production
