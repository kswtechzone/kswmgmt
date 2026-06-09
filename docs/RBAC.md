# KSWMS Role-Based Access Control

## Overview

KSWMS implements a **fine-grained RBAC** system where permissions are assigned to roles, and roles are assigned to users. All roles and permissions are tenant-scoped (except global super_admin).

## Role Hierarchy

```
Role Hierarchy (least to most privileged):

  CUSTOMER          Limited read access
     │
  EMPLOYEE          Basic internal access
     │
  MANAGER           Team and project management
     │
  TENANT_OWNER      Full tenant administration
     │
  SUPER_ADMIN       Global system access (platform-wide)
```

## Default Roles

### SUPER_ADMIN
- **Slug**: `super_admin`
- **System**: Yes (cannot be deleted)
- **Scope**: Platform-wide (not bound to single tenant)
- **Default permissions**: All 14 permissions

### TENANT_OWNER
- **Slug**: `tenant_owner`
- **System**: Yes
- **Scope**: Single tenant
- **Default permissions**: users (CRUD), roles (CRUD), tenants (RU), settings (RU), audit (R), notifications (R)

### MANAGER
- **Slug**: `manager`
- **System**: Yes
- **Scope**: Single tenant
- **Default permissions**: users (R, C, U), settings (R), notifications (R)

### EMPLOYEE
- **Slug**: `employee`
- **System**: Yes
- **Scope**: Single tenant
- **Default permissions**: users (R), settings (R), notifications (R)

### CUSTOMER
- **Slug**: `customer`
- **System**: Yes
- **Scope**: Single tenant
- **Default permissions**: users (R)

## Permission Structure

Permissions use a **resource:action** naming convention:

```
format: {resource}:{action}

Examples:
  users:create
  users:read
  users:update
  users:delete
  roles:create
  roles:read
  roles:update
  roles:delete
  tenants:read
  tenants:update
  settings:read
  settings:update
  audit:read
  notifications:read
```

### Default Permission Set

| Resource | Actions | Description |
|----------|---------|-------------|
| `users` | create, read, update, delete | User management |
| `roles` | create, read, update, delete | Role management |
| `tenants` | read, update | Tenant configuration |
| `settings` | read, update | System settings |
| `audit` | read | Audit log access |
| `notifications` | read | Notification access |

## Guard Implementation

### JwtAuthGuard
- **Purpose**: Verify JWT token validity
- **Applied**: Globally via `APP_GUARD`
- **Bypass**: `@Public()` decorator
- **File**: `src/common/guards/jwt-auth.guard.ts`

### RolesGuard
- **Purpose**: Check user has required role(s)
- **Applied**: Per-controller or per-route
- **Usage**: `@Roles('super_admin', 'tenant_owner')`
- **File**: `src/modules/rbac/guards/roles.guard.ts`

**How RolesGuard works**:
```typescript
async canActivate(context: ExecutionContext): Promise<boolean> {
  const requiredRoles = this.reflector.getAllAndOverride<string[]>(
    ROLES_KEY,
    [context.getHandler(), context.getClass()],
  );

  // If no roles required, allow
  if (!requiredRoles || requiredRoles.length === 0) return true;

  // Get user from request (set by JwtAuthGuard)
  const user = request.user;

  // Fetch user with role from database
  const userWithRole = await this.prisma.user.findUnique({
    where: { id: user.id },
    include: { role: true },
  });

  // Check if user's role matches any required role
  const hasRole = requiredRoles.some(
    (role) =>
      role.toLowerCase() === userWithRole.role.slug.toLowerCase() ||
      role.toLowerCase() === userWithRole.role.name.toLowerCase(),
  );

  if (!hasRole) throw new ForbiddenException('Insufficient role permissions');
  return true;
}
```

## Tenant-Aware Permissions

- `Roles` are scoped per tenant (`roles.tenantId`)
- `Permissions` are global (system-wide)
- `RolePermissions` join table connects roles to permissions
- A user sees only roles within their tenant
- `SUPER_ADMIN` roles can span tenants (used for platform administration)

### Query Scoping Example

```typescript
// RBAC service — roles are always queried by tenantId
async getRoles(tenantId: string) {
  return this.prisma.role.findMany({
    where: { tenantId, deletedAt: null },
    include: {
      permissions: {
        include: { permission: true },
      },
      _count: { select: { users: true } },
    },
  });
}
```

## Route Protection Matrix

| Route | JWT Required | Role Required | Allowed Roles |
|-------|-------------|---------------|---------------|
| POST /auth/register | No | No | Public |
| POST /auth/login | No | No | Public |
| POST /auth/refresh | No | No | Public |
| POST /auth/logout | Yes | No | Any authenticated |
| GET /auth/me | Yes | No | Any authenticated |
| POST /auth/forgot-password | No | No | Public |
| POST /auth/reset-password | No | No | Public |
| POST /auth/verify-otp | No | No | Public |
| POST /users | Yes | No | Any authenticated |
| GET /users | Yes | No | Any authenticated |
| PATCH /users/:id | Yes | No | Any authenticated |
| DELETE /users/:id | Yes | No | Any authenticated |
| POST /tenant | No | No | Public |
| GET /tenant/:id | Yes | No | Any authenticated |
| PATCH /tenant/:id | Yes | Yes | super_admin, tenant_owner |
| DELETE /tenant/:id | Yes | Yes | super_admin |
| POST /rbac/roles | Yes | Yes | super_admin, tenant_owner |
| GET /rbac/roles | Yes | No | Any authenticated |
| PATCH /rbac/roles/:id | Yes | Yes | super_admin, tenant_owner |
| POST /rbac/roles/:id/permissions | Yes | Yes | super_admin, tenant_owner |
| GET /rbac/permissions | Yes | No | Any authenticated |
| GET /audit | Yes | Yes | super_admin, tenant_owner |
| GET /settings | Yes | Yes | super_admin, tenant_owner, manager |
| PUT /settings/:key | Yes | Yes | super_admin, tenant_owner |
| DELETE /settings/:key | Yes | Yes | super_admin, tenant_owner |

## How to Add New Roles / Permissions

### 1. Add New Permission

**Prisma schema** (`prisma/schema.prisma`):
- Permission is not hardcoded — uses `resource` + `action` strings
- Simply create a new permission record via the API or seed script

**Seed script** (`prisma/seed.ts`):
```typescript
// Add to DEFAULT_PERMISSIONS array
{ resource: 'reports', action: 'read', description: 'Read reports' },
{ resource: 'reports', action: 'export', description: 'Export reports' },
```

**API**: POST /rbac/roles/:id/permissions to assign to existing roles.

### 2. Add New Role

**Prisma schema**: Add to `RoleSlug` enum if you want a typed slug:
```prisma
enum RoleSlug {
  SUPER_ADMIN
  TENANT_OWNER
  MANAGER
  EMPLOYEE
  CUSTOMER
  NEW_ROLE
}
```

**Seed script**: Add to `rolesData` array:
```typescript
{ name: 'New Role', slug: RoleSlug.NEW_ROLE, description: 'Description', isSystem: false },
```

**Permissions**: Add to `ROLE_PERMISSION_MAP`:
```typescript
new_role: ['reports:read', 'reports:export'],
```

**API**: Roles can also be created at runtime via `POST /rbac/roles`.

### 3. Protect a New Route

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin', 'tenant_owner')
@Get('protected-route')
async protectedEndpoint() {
  return this.service.doSomething();
}
```
