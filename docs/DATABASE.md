# KSWMS Database Documentation

## Technology

- **Database**: PostgreSQL 16
- **ORM**: Prisma 5
- **Migration Tool**: Prisma Migrate

## Entity Relationship Diagram

```
┌───────────────────┐       ┌───────────────────────┐
│      Tenant       │       │         User           │
├───────────────────┤       ├───────────────────────┤
│ id (PK, UUID)     │◄──────┤ id (PK, UUID)         │
│ name              │  1:N  │ email (UK)            │
│ slug (UK)         │       │ phone                 │
│ domain (UK)       │       │ passwordHash          │
│ subdomain (UK)    │       │ firstName             │
│ logo              │       │ lastName               │
│ favicon           │       │ avatar                │
│ primaryColor      │       │ status (enum)         │
│ secondaryColor    │       │ isVerified            │
│ status (enum)     │       │ lastLoginAt           │
│ config (JSON)     │       │ tenantId (FK) ────────┤
│ createdAt         │       │ roleId (FK) ──────────┤
│ updatedAt         │       │ createdAt             │
│ deletedAt         │       │ updatedAt             │
└───────────────────┘       │ deletedAt             │
        │                   └───────────┬───────────┘
        │                               │
        │ 1:N                  ┌────────┴──────────────┐
        │                      │                       │
        ▼              ┌───────▼──────┐       ┌───────▼────────┐
┌───────────────┐     │   Session    │       │   RefreshToken  │
│  AuditLog     │     ├──────────────┤       ├────────────────┤
├───────────────┤     │ id (PK, UUID)│       │ id (PK, UUID)  │
│ id (PK, UUID) │     │ userId (FK)  │       │ token (UK)     │
│ action (enum) │     │ refreshToken │       │ userId (FK)    │
│ entity        │     │ userAgent    │       │ expiresAt      │
│ entityId      │     │ ipAddress    │       │ revokedAt      │
│ metadata(JSON)│     │ isValid      │       │ createdAt      │
│ ipAddress     │     │ expiresAt    │       └────────────────┘
│ userAgent     │     │ createdAt    │
│ userId (FK)   │     └──────────────┘       ┌────────────────┐
│ tenantId (FK) │                            │    OtpCode     │
│ createdAt     │                            ├────────────────┤
└───────────────┘                            │ id (PK, UUID)  │
                                             │ code           │
┌───────────────┐     ┌────────────────┐     │ userId (FK)    │
│   Setting     │     │     Role       │     │ type           │
├───────────────┤     ├────────────────┤     │ attempts       │
│ id (PK, UUID) │     │ id (PK, UUID)  │     │ maxAttempts    │
│ key           │     │ name           │     │ isValid        │
│ value (JSON)  │◄────┤ slug (enum)    │     │ expiresAt      │
│ tenantId (FK) │ 1:N │ description    │     │ verifiedAt     │
│ createdAt     │     │ isSystem       │     │ createdAt      │
│ updatedAt     │     │ tenantId (FK)  │     └────────────────┘
└───────────────┘     │ createdAt      │
                      │ updatedAt      │     ┌────────────────┐
                      │ deletedAt      │     │  EmailLog      │
                      └───────┬────────┘     ├────────────────┤
                              │              │ id (PK, UUID)  │
                              │ 1:N          │ to             │
                              ▼              │ subject        │
                      ┌────────────────┐     │ body           │
                      │ RolePermission │     │ template       │
                      ├────────────────┤     │ sentAt         │
                      │ roleId (FK)    │     │ status         │
                      │ permissionId   │     │ error          │
                      │ createdAt      │     │ metadata(JSON) │
                      └────────────────┘     │ createdAt      │
                              ▲              └────────────────┘
                              │
                      ┌───────┴────────┐
                      │  Permission    │
                      ├────────────────┤
                      │ id (PK, UUID)  │
                      │ resource       │
                      │ action         │
                      │ description    │
                      │ createdAt      │
                      └────────────────┘
```

## Table Descriptions

### tenants
Multi-tenant organizations. Each tenant represents a customer organization.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| name | String | Organization name |
| slug | String (unique) | URL-safe identifier |
| domain | String? (unique) | Custom domain |
| subdomain | String? (unique) | Subdomain on kswms.cloud |
| logo | String? | Logo URL |
| favicon | String? | Favicon URL |
| primaryColor | String? | Brand primary color (#2563eb) |
| secondaryColor | String? | Brand secondary color (#1e40af) |
| status | Enum | ACTIVE, SUSPENDED, TRIAL, CANCELLED |
| config | JSON? | Additional tenant config |
| deletedAt | DateTime? | Soft delete timestamp |

**Enums**: `TenantStatus { ACTIVE, SUSPENDED, TRIAL, CANCELLED }`

### users
User accounts, scoped to tenants. Each user belongs to exactly one tenant.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| email | String (unique) | User email (global unique) |
| phone | String? | Phone number |
| passwordHash | String | bcrypt hash (12 rounds) |
| firstName | String? | First name |
| lastName | String? | Last name |
| avatar | String? | Avatar URL |
| status | Enum | PENDING, ACTIVE, SUSPENDED, BLOCKED |
| isVerified | Boolean | Email verified |
| lastLoginAt | DateTime? | Last login timestamp |
| tenantId | UUID (FK → tenants) | Owning tenant |
| roleId | UUID? (FK → roles) | Assigned role |

**Enums**: `UserStatus { PENDING, ACTIVE, SUSPENDED, BLOCKED }`

### roles
Role definitions, scoped to tenants.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| name | String | Display name (e.g., "Super Admin") |
| slug | Enum | Slug (e.g., SUPER_ADMIN) |
| description | String? | Description |
| isSystem | Boolean | System-defined role (cannot be deleted) |
| tenantId | UUID (FK → tenants) | Owning tenant |

**Unique**: `@@unique([slug, tenantId])` — slug unique per tenant
**Enums**: `RoleSlug { SUPER_ADMIN, TENANT_OWNER, MANAGER, EMPLOYEE, CUSTOMER }`

### permissions
Available permissions in the system. Global across all tenants.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| resource | String | Resource name (e.g., "users") |
| action | String | Action name (e.g., "create") |
| description | String? | Description |

**Unique**: `@@unique([resource, action])`

### role_permissions
Join table linking roles to permissions (many-to-many).

| Column | Type | Description |
|--------|------|-------------|
| roleId | UUID (FK → roles) | Role |
| permissionId | UUID (FK → permissions) | Permission |

**Composite PK**: `@@id([roleId, permissionId])`

### sessions
User session tracking for refresh token rotation.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| userId | UUID (FK → users) | User |
| refreshToken | String (unique) | Stored refresh token |
| userAgent | String? | Browser/device user agent |
| ipAddress | String? | Client IP |
| isValid | Boolean | Session still valid |
| expiresAt | DateTime | Session expiry (7 days) |

### refresh_tokens
Refresh token store used for password reset tokens.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| token | String (unique) | Hashed token value |
| userId | UUID (FK → users) | User |
| expiresAt | DateTime | Expiry (1 hour for reset) |
| revokedAt | DateTime? | When token was revoked |

### otp_codes
OTP verification codes.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| code | String | 6-digit code |
| userId | UUID (FK → users) | User |
| type | String | EMAIL_VERIFICATION (default) |
| attempts | Int | Current attempt count |
| maxAttempts | Int | Max allowed attempts (default: 5) |
| isValid | Boolean | Code still valid |
| expiresAt | DateTime | Expiry (5 minutes) |
| verifiedAt | DateTime? | When verified |

### audit_logs
Audit trail for all important actions.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| action | Enum | CREATE, UPDATE, DELETE, LOGIN, LOGOUT, VERIFY_OTP, RESET_PASSWORD, EXPORT, IMPORT |
| entity | String | Affected entity type |
| entityId | String? | Affected entity ID |
| metadata | JSON? | Action metadata |
| ipAddress | String? | Client IP |
| userAgent | String? | User agent |
| userId | UUID? (FK) | Acting user |
| tenantId | UUID (FK) | Tenant scope |

**Enums**: `AuditAction { CREATE, UPDATE, DELETE, LOGIN, LOGOUT, VERIFY_OTP, RESET_PASSWORD, EXPORT, IMPORT }`

### settings
Tenant-scoped key-value configuration store.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| key | String | Setting key |
| value | JSON | Setting value |
| tenantId | UUID (FK → tenants) | Tenant scope |

**Unique**: `@@unique([key, tenantId])`

### email_logs
Email delivery log.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| to | String | Recipient email |
| subject | String | Email subject |
| body | String? | Email body |
| template | String? | Template used |
| sentAt | DateTime | When sent |
| status | String | PENDING, SENT, FAILED |
| error | String? | Error message if failed |
| metadata | JSON? | Additional metadata |

## Indexes

| Table | Index | Column(s) | Purpose |
|-------|-------|-----------|---------|
| users | `@@index([tenantId])` | tenantId | Tenant-scoped queries |
| users | `@@index([email])` | email | Login lookup |
| users | `@@index([roleId])` | roleId | Role-based queries |
| roles | `@@index([tenantId])` | tenantId | Tenant-scoped queries |
| sessions | `@@index([userId])` | userId | User sessions lookup |
| sessions | `@@index([refreshToken])` | refreshToken | Token refresh lookup |
| refresh_tokens | `@@index([userId])` | userId | User tokens lookup |
| refresh_tokens | `@@index([token])` | token | Token lookup |
| otp_codes | `@@index([userId])` | userId | User OTPs lookup |
| otp_codes | `@@index([code])` | code | Code lookup |
| audit_logs | `@@index([tenantId])` | tenantId | Tenant-scoped audit |
| audit_logs | `@@index([userId])` | userId | User audit trail |
| audit_logs | `@@index([action])` | action | Action filtering |
| audit_logs | `@@index([createdAt])` | createdAt | Date range queries |
| email_logs | `@@index([to])` | to | Recipient lookup |
| email_logs | `@@index([sentAt])` | sentAt | Date-based queries |

## Relations

| Source | Relation | Target | Cardinality |
|--------|----------|--------|-------------|
| Tenant | has many | User | 1:N |
| Tenant | has many | Role | 1:N |
| Tenant | has many | AuditLog | 1:N |
| Tenant | has many | Setting | 1:N |
| User | belongs to | Tenant | N:1 |
| User | belongs to | Role | N:1 |
| User | has many | Session | 1:N |
| User | has many | RefreshToken | 1:N |
| User | has many | OtpCode | 1:N |
| User | has many | AuditLog | 1:N |
| Role | belongs to | Tenant | N:1 |
| Role | has many | User | 1:N |
| Role | has many | RolePermission | 1:N |
| Permission | has many | RolePermission | 1:N |
| RolePermission | belongs to | Role | N:1 |
| RolePermission | belongs to | Permission | N:1 |
| AuditLog | belongs to | User | N:1 |
| AuditLog | belongs to | Tenant | N:1 |
| Setting | belongs to | Tenant | N:1 |
| Session | belongs to | User | N:1 |
| RefreshToken | belongs to | User | N:1 |
| OtpCode | belongs to | User | N:1 |

## Soft Delete Pattern

Tables that support soft deletes include a `deletedAt` nullable timestamp:
- `tenants.deletedAt`
- `users.deletedAt`
- `roles.deletedAt`

All queries must filter `WHERE deletedAt IS NULL` to exclude soft-deleted records. Prisma does not support this natively — it must be applied manually in queries or via middleware.

## Migrations

```bash
# Create migration
pnpm db:migrate

# Apply to production
npx prisma migrate deploy

# Reset database
npx prisma migrate reset

# Open Prisma Studio
pnpm prisma:studio
```

## Seed Data

The seed script (`prisma/seed.ts`) creates:
1. 14 default permissions (users CRUD, roles CRUD, tenants R/U, settings R/U, audit R, notifications R)
2. A demo tenant: "Demo Company" (slug: `demo-company`, subdomain: `demo`)
3. 5 default roles with pre-assigned permissions (super_admin, tenant_owner, manager, employee, customer)
4. A super admin user: `admin@kswms.cloud` / `Admin@123`
5. A demo employee: `employee@demo.com` / `Employee@123`
6. Default settings: company_name, timezone, currency, business_hours
