# KSWMS Backend Architecture

## NestJS Module Structure

```
src/
├── main.ts                          # Entry point, bootstrap, Swagger
├── app.module.ts                    # Root module, imports all modules
├── config/
│   ├── configuration.ts             # Centralized typed config
│   └── redis.module.ts              # Redis client provider
├── prisma/
│   ├── prisma.module.ts             # Global database module
│   └── prisma.service.ts            # PrismaClient wrapper
├── events/
│   └── event-types.ts               # Event type constants + interfaces
├── common/
│   ├── decorators/
│   │   ├── current-user.decorator.ts # @CurrentUser() param decorator
│   │   ├── public.decorator.ts       # @Public() route decorator
│   │   └── tenant.decorator.ts       # @Tenant() param decorator
│   ├── guards/
│   │   └── jwt-auth.guard.ts         # Global JWT guard (passport)
│   ├── middleware/
│   │   ├── tenant.middleware.ts      # Tenant resolution middleware
│   │   └── logging.middleware.ts     # Request logging
│   ├── interceptors/
│   │   ├── transform.interceptor.ts  # Response shape transform
│   │   └── logging.interceptor.ts    # Logging interceptor
│   ├── filters/
│   │   └── http-exception.filter.ts  # Global exception filter
│   └── pipes/
│       └── validation.pipe.ts        # Global validation pipe
└── modules/
    ├── auth/
    ├── users/
    ├── tenant/
    ├── rbac/
    ├── mail/
    ├── otp/
    ├── audit/
    ├── notifications/
    └── settings/
```

## Module List

### AuthModule
- **Path**: `src/modules/auth/`
- **Purpose**: Authentication and authorization
- **Key files**: `auth.controller.ts`, `auth.service.ts`, `strategies/jwt.strategy.ts`, `strategies/jwt-refresh.strategy.ts`
- **Endpoints**: Register, Login, Logout, Refresh Token, Forgot/Reset Password, Verify OTP, Get Profile
- **Events published**: `user.registered`, `otp.generated`, `user.verified`, `user.logged_in`, `user.logged_out`, `password.reset_requested`, `password.reset_completed`

### UsersModule
- **Path**: `src/modules/users/`
- **Purpose**: User CRUD operations, tenant-scoped
- **Key files**: `users.controller.ts`, `users.service.ts`, `dto/`
- **Endpoints**: Create, List (paginated), Get by ID, Update, Soft Delete
- **Scoped by**: `tenantId` from authenticated user

### TenantModule
- **Path**: `src/modules/tenant/`
- **Purpose**: Multi-tenant organization management
- **Key files**: `tenant.controller.ts`, `tenant.service.ts`, `guards/tenant.guard.ts`
- **Endpoints**: Create, Get, Update (branding), Soft Delete, Resolve by Subdomain
- **Features**: Slug/domain/subdomain uniqueness, branding config (logo, colors, favicon)

### RbacModule
- **Path**: `src/modules/rbac/`
- **Purpose**: Role-based access control
- **Key files**: `rbac.controller.ts`, `rbac.service.ts`, `guards/roles.guard.ts`, `decorators/roles.decorator.ts`
- **Endpoints**: Create Role, List Roles, Update Role, Assign Permissions, List Permissions
- **Default roles**: super_admin, tenant_owner, manager, employee, customer

### MailModule
- **Path**: `src/modules/mail/`
- **Purpose**: Email sending via BullMQ queue
- **Key files**: `mail.module.ts`, `mail.service.ts`, `mail.queue.ts`, `controllers/mail.controller.ts`, `templates/`
- **Templates**: `welcome.template.ts`, `otp.template.ts`, `password-reset.template.ts`
- **Queue**: BullMQ `emails` queue with exponential backoff (3 retries)

### OtpModule
- **Path**: `src/modules/otp/`
- **Purpose**: One-time password generation and verification
- **Key files**: `otp.controller.ts`, `otp.service.ts`
- **Endpoints**: Generate OTP, Verify OTP, Resend OTP
- **Constraints**: 5 max attempts, 60s resend cooldown, 5-minute TTL

### AuditModule
- **Path**: `src/modules/audit/`
- **Purpose**: Audit trail logging
- **Key files**: `audit.controller.ts`, `audit.service.ts`
- **Endpoints**: List audit logs with filtering and pagination
- **Access**: super_admin, tenant_owner roles only
- **Filterable by**: action, entity, userId, date range

### NotificationsModule
- **Path**: `src/modules/notifications/`
- **Purpose**: Notification dispatching
- **Key files**: `notifications.service.ts`, `notification.queue.ts`
- **Types**: email, push, in_app
- **Queue**: BullMQ `notifications` queue with exponential backoff (3 retries)

### SettingsModule
- **Path**: `src/modules/settings/`
- **Purpose**: Tenant-specific key-value configuration
- **Key files**: `settings.controller.ts`, `settings.service.ts`, `dto/setting.dto.ts`
- **Endpoints**: Get all, Get by key, Set/Upsert, Delete
- **Access**: manager+ for reads, tenant_owner+ for writes

## API Routes Table

### Authentication (`/api/v1/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /register | Public | Register new user |
| POST | /login | Public | Login, returns JWT + cookies |
| POST | /logout | JWT | Logout, invalidate session |
| POST | /refresh | Public | Refresh access token |
| POST | /forgot-password | Public | Request password reset email |
| POST | /reset-password | Public | Reset password with token |
| POST | /verify-otp | Public | Verify OTP code |
| GET | /me | JWT | Get current user profile |

### Users (`/api/v1/users`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | / | JWT | Create user (tenant-scoped) |
| GET | / | JWT | List users (paginated) |
| GET | /:id | JWT | Get user by ID |
| PATCH | /:id | JWT | Update user |
| DELETE | /:id | JWT | Soft delete user |

### Tenants (`/api/v1/tenant`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | / | Public | Create new tenant |
| GET | /:id | JWT | Get tenant details |
| PATCH | /:id | JWT + Roles | Update tenant |
| DELETE | /:id | JWT + Roles | Soft delete tenant |
| GET | /resolve/:subdomain | Public | Resolve by subdomain |

### RBAC (`/api/v1/rbac`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /roles | JWT + Roles | Create role |
| GET | /roles | JWT | List roles |
| PATCH | /roles/:id | JWT + Roles | Update role |
| POST | /roles/:id/permissions | JWT + Roles | Assign permissions |
| GET | /permissions | JWT | List all permissions |

### OTP (`/api/v1/otp`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /generate | JWT | Generate new OTP |
| POST | /verify | Public | Verify OTP code |
| POST | /resend | JWT | Resend OTP code |

### Audit (`/api/v1/audit`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | / | JWT + Roles | List audit logs (filtered/paginated) |

### Settings (`/api/v1/settings`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | / | JWT + Roles | Get all settings |
| GET | /:key | JWT + Roles | Get setting by key |
| PUT | /:key | JWT + Roles | Set/update setting |
| DELETE | /:key | JWT + Roles | Delete setting |

## Authentication Flow

```
1. User submits credentials → POST /auth/login
2. Server validates email + password (bcrypt compare)
3. Generates:
   - Access token (JWT, 15min expiry) — signed with JWT_ACCESS_SECRET
   - Refresh token (JWT, 7d expiry) — signed with JWT_REFRESH_SECRET
4. Creates Session record in database (userId, refreshToken, userAgent, ip)
5. Sets HTTP-only cookies:
   - access_token (15min, httpOnly, secure in prod)
   - refresh_token (7d, httpOnly, secure in prod)
6. Returns { user, accessToken } in response body
```

## JWT Token Strategy

- **Access Token**: Short-lived (15 min), carries `sub`, `email`, `tenantId`, `role`
- **Refresh Token**: Long-lived (7 days), includes `tokenId` for rotation
- **Token Rotation**: Each refresh invalidates old session, creates new one
- **Extraction**: From `Authorization: Bearer <token>` header or `access_token` cookie
- **Validation**: JwtStrategy calls Prisma to verify user still exists and is active
- **Public routes**: Decorated with `@Public()`, bypass JWT guard

## OTP Flow

```
┌──────────┐                  ┌──────────┐              ┌──────────┐
│  Client  │                  │   Auth   │              │  Mail    │
│          │                  │  Service │              │  Queue   │
└────┬─────┘                  └────┬─────┘              └────┬─────┘
     │                             │                         │
     │  POST /auth/register        │                         │
     ├────────────────────────────►│                         │
     │                             │  Hash password          │
     │                             │  Create user (PENDING)  │
     │                             │  Generate OTP (6-digit) │
     │                             │  Save to otp_codes      │
     │                             │                         │
     │                             │  Emit OTP_GENERATED     │
     │                             ├────────────────────────►│
     │                             │                         │
     │  { user, "OTP sent" }       │                         │
     │◄────────────────────────────┤                         │
     │                             │                         │
     │  POST /auth/verify-otp      │                         │
     │  { email, code }            │                         │
     ├────────────────────────────►│                         │
     │                             │  Validate OTP:          │
     │                             │  - Code matches?        │
     │                             │  - Not expired?         │
     │                             │  - Under max attempts?  │
     │                             │  - Not already used?    │
     │                             │                         │
     │                             │  If valid:              │
     │                             │  - Mark OTP verified    │
     │                             │  - Set user ACTIVE      │
     │                             │  - Set user verified    │
     │                             │  - Emit USER_VERIFIED   │
     │                             │                         │
     │  { "Email verified" }       │                         │
     │◄────────────────────────────┤                         │
```

## Tenant Resolution Flow

```
Request arrives
      │
      ▼
TenantMiddleware extracts tenantId:
  ├─ From header: x-tenant-id
  └─ From subdomain: tenant.kswms.cloud → "tenant"
      │
      ▼
Lookup tenant in database:
  ├─ By ID if UUID format
  └─ By subdomain if contains "."
      │
      ▼
If found:
  ├─ req.tenant = tenant object
  └─ req.tenantId = tenant.id
      │
      ▼
Controllers use @CurrentUser('tenantId') or @Tenant() decorators
to access resolved tenant info in request handlers
```

## Configuration

The NestJS `ConfigModule` loads from `.env` and `.env.local` files. Configuration is centralized in `src/config/configuration.ts` which returns a typed configuration object with sensible defaults. All environment variables are validated at bootstrap.

### Key Configuration Sections

| Section | Key Variables |
|---------|--------------|
| App | `PORT`, `NODE_ENV`, `FRONTEND_URL`, `BACKEND_URL` |
| Database | `DATABASE_URL` |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` |
| JWT | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` |
| OTP | length (6), ttl (300s), maxAttempts (5), resendCooldown (60s) |
| SMTP | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_NAME`, `SMTP_FROM_EMAIL` |
| Cookie | `COOKIE_SECRET`, secure, httpOnly, sameSite |
| Logging | `LOG_LEVEL`, `LOG_MAX_FILES`, `LOG_MAX_SIZE` |
