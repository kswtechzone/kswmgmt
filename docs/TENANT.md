# KSWMS Multi-Tenant Architecture

## Overview

KSWMS is a **multi-tenant SaaS platform** where each tenant is an organization with its own isolated data, users, roles, settings, and branding. The system uses **row-level isolation** — all tenant-scoped data includes a `tenantId` foreign key, and every query is filtered by the current tenant context.

## Tenant Isolation Strategy

### Row-Level Isolation (via tenantId)

Every tenant-scoped table includes a `tenantId` column that references the `tenants` table. Data from different tenants is never mixed at the query level:

| Table | tenantId Column | Constraint |
|-------|----------------|------------|
| `users` | `tenantId` (required) | Foreign key to `tenants.id` |
| `roles` | `tenantId` (required) | Unique `[slug, tenantId]` |
| `settings` | `tenantId` (required) | Unique `[key, tenantId]` |
| `audit_logs` | `tenantId` (required) | Indexed for query perf |
| `otp_codes` | Via `user.tenantId` | Indirect isolation |

**Key design decisions**:
- `email` is globally unique (not per-tenant) — prevents cross-tenant email collisions
- Role `slug` is unique per tenant — each tenant can have their own "Manager" role
- Settings `key` is unique per tenant — each tenant has independent configuration

### Tenant Resolution

The tenant context is resolved in `TenantMiddleware` and attached to each request:

1. **Header-based**: Check `x-tenant-id` header
2. **Subdomain-based**: Extract subdomain from host header
3. **JWT-based**: Decoded from JWT payload after authentication

```typescript
// src/common/middleware/tenant.middleware.ts
async use(req: Request, _res: Response, next: NextFunction) {
  const tenantId =
    (req.headers['x-tenant-id'] as string) ||
    this.extractFromSubdomain(req);

  if (tenantId) {
    const tenant = await this.prisma.tenant.findFirst({
      where: {
        OR: [
          { id: tenantId },
          ...(tenantId.includes('.') ? [{ subdomain: tenantId }] : []),
        ],
      },
    });
    if (tenant) {
      (req as any).tenant = tenant;
      (req as any).tenantId = tenant.id;
    }
  }
  next();
}
```

### Tenant Resolution Priority

```
1. x-tenant-id header (UUID or subdomain)
   └── If found in DB → set req.tenantId
2. Subdomain extraction from Host header
   ├── host: "demo.kswms.cloud" → subdomain: "demo"
   └── If found in DB → set req.tenantId
3. JWT payload (for authenticated requests)
   └── tenantId embedded in token claims
```

## Tenant Lifecycle

### Creation
- Public endpoint `POST /api/v1/tenant`
- Requires unique `slug`, optional `subdomain` and `domain`
- Status defaults to `TRIAL`
- On creation, defaults roles are not automatically created — the seed script handles this for the demo tenant. In production, a tenant creation flow should create default roles and an owner user.

### States
| Status | Description |
|--------|-------------|
| `TRIAL` | New tenant, time-limited access |
| `ACTIVE` | Active subscription, full access |
| `SUSPENDED` | Payment/terms issue, access blocked |
| `CANCELLED` | Account closed |

### Deletion (Soft)
- `DELETE /api/v1/tenant/:id` sets `deletedAt` timestamp
- All queries filter `WHERE deletedAt IS NULL`
- Hard deletion is not implemented — data is preserved for recovery

## Tenant Branding

Each tenant can customize their visual identity:

| Field | Type | Example |
|-------|------|---------|
| `logo` | String (URL) | `https://cdn.kswms.com/tenant123/logo.png` |
| `favicon` | String (URL) | `https://cdn.kswms.com/tenant123/favicon.ico` |
| `primaryColor` | String (hex) | `#2563eb` |
| `secondaryColor` | String (hex) | `#1e40af` |

Branding is served via the tenant API and applied dynamically in the frontend.

## Tenant Configuration

The `config` JSON field on the tenant table stores flexible configuration:

```json
{
  "timezone": "America/New_York",
  "currency": "USD",
  "dateFormat": "YYYY-MM-DD",
  "timeFormat": "HH:mm",
  "weekStartDay": "monday",
  "locale": "en-US"
}
```

Additional settings are stored in the `settings` key-value table.

## Subdomain Routing with Nginx

```nginx
# Wildcard subdomain routing in nginx/sites/kswms.conf
server {
    listen 443 ssl http2;
    server_name ~^(?<subdomain>.+)\.kswms\.cloud$;

    location / {
        proxy_pass http://frontend:3000;
        proxy_set_header X-Subdomain $subdomain;
    }

    location /api/ {
        proxy_pass http://backend:4000;
        proxy_set_header X-Subdomain $subdomain;
    }
}
```

**Flow**:
1. User visits `demo.kswms.cloud`
2. Nginx captures `demo` as `$subdomain`
3. Request forwarded to backend with `X-Subdomain: demo` header
4. TenantMiddleware reads header, resolves tenant by subdomain
5. Frontend receives tenant context for branding

## Data Segregation

### Best Practices
- **Never** write queries without `tenantId` filter
- **All** create operations derive `tenantId` from request context
- **Indexes** on `tenantId` columns for performance
- **Unique constraints** scoped per tenant where appropriate

### Cross-Tenant Data
- `permissions` table is global (shared across tenants)
- `email_logs` is global (for auditing)
- `otp_codes` is user-scoped, isolated via user's tenant

### Security
- `TenantMiddleware` is the single source of truth for tenant context
- JWT tokens embed `tenantId` — validated at middleware level
- Controllers receive tenant context via `@CurrentUser('tenantId')`
- There is no mechanism for a tenant to access another tenant's data
