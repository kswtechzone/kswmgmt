# KSWMS API Documentation

## Overview

- **Base URL**: `/api/v1`
- **Protocol**: HTTP/HTTPS
- **Format**: JSON
- **Auth**: JWT Bearer token + HTTP-only cookies
- **Docs**: Swagger UI at `/api/docs`

## Standard Response Format

### Success Response
```json
{
  "data": { ... },
  "message": "Operation successful",
  "statusCode": 200
}
```

### Error Response
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "errors": [
    { "field": "email", "message": "email must be a valid email" }
  ]
}
```

### Paginated Response
```json
{
  "data": [ ... ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

## Error Codes

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | Bad Request | Validation error / invalid input |
| 401 | Unauthorized | Missing or invalid JWT |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate resource (e.g., email taken) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server-side failure |

## Authentication

- **Header**: `Authorization: Bearer <token>`
- **Cookie**: `access_token` (HTTP-only, Secure in production)
- **Refresh**: `refresh_token` cookie or body parameter

## Rate Limiting

Applied globally via `@nestjs/throttler`:

| Tier | Window | Max Requests |
|------|--------|-------------|
| Short | 1 second | 10 |
| Medium | 10 seconds | 50 |
| Long | 60 seconds | 100 |

Auth endpoints also throttled at Nginx level: 5 req/s per IP.

---

## Authentication Endpoints

### POST /api/v1/auth/register
Register a new user account.

**Auth**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "StrongPass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "message": "Registration successful. Please verify your email with the OTP sent."
}
```

---

### POST /api/v1/auth/login
Authenticate user and receive tokens.

**Auth**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

**Response** (200):
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "status": "ACTIVE",
    "isVerified": true,
    "role": "CUSTOMER",
    "tenantId": "uuid"
  },
  "accessToken": "jwt-token-here"
}
```

**Cookies set**: `access_token` (15min), `refresh_token` (7d)

---

### POST /api/v1/auth/logout
Logout and invalidate session.

**Auth**: JWT

**Request Body**: None (refresh token from cookie)

**Response** (200):
```json
{
  "message": "Logged out successfully"
}
```

**Cookies cleared**: `access_token`, `refresh_token`

---

### POST /api/v1/auth/refresh
Refresh access token using refresh token.

**Auth**: Public

**Request Body** (optional, can use cookie):
```json
{
  "refreshToken": "refresh-token-value"
}
```

**Response** (200):
```json
{
  "accessToken": "new-jwt-token"
}
```

**Cookies refreshed**: `access_token`, `refresh_token`

---

### POST /api/v1/auth/forgot-password
Request password reset email.

**Auth**: Public

**Request Body**:
```json
{
  "email": "user@example.com"
}
```

**Response** (200):
```json
{
  "message": "If the email exists, a reset link has been sent.",
  "resetToken": "uuid-token"
}
```

---

### POST /api/v1/auth/reset-password
Reset password using reset token.

**Auth**: Public

**Request Body**:
```json
{
  "token": "reset-token-from-email",
  "password": "NewStrongPass123!"
}
```

**Response** (200):
```json
{
  "message": "Password has been reset successfully"
}
```

---

### POST /api/v1/auth/verify-otp
Verify email with OTP code.

**Auth**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response** (200):
```json
{
  "message": "Email verified successfully"
}
```

---

### GET /api/v1/auth/me
Get current authenticated user profile.

**Auth**: JWT

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "avatar": null,
  "status": "ACTIVE",
  "isVerified": true,
  "lastLoginAt": "2024-01-01T00:00:00.000Z",
  "tenantId": "uuid",
  "roleId": "uuid",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "role": { "slug": "CUSTOMER", "name": "Customer" },
  "tenant": { "id": "uuid", "name": "Demo Company", "slug": "demo-company" }
}
```

---

## User Endpoints

### POST /api/v1/users
Create a new user (tenant-scoped).

**Auth**: JWT

**Request Body**:
```json
{
  "email": "newuser@example.com",
  "password": "StrongPass123!",
  "firstName": "Jane",
  "lastName": "Doe",
  "roleId": "uuid"
}
```

**Response** (201): Created user object

---

### GET /api/v1/users
List users with pagination.

**Auth**: JWT

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 10)

**Response** (200): Paginated user list

---

### GET /api/v1/users/:id
Get user by ID.

**Auth**: JWT

**Response** (200): User object

---

### PATCH /api/v1/users/:id
Update user.

**Auth**: JWT

**Response** (200): Updated user object

---

### DELETE /api/v1/users/:id
Soft delete user.

**Auth**: JWT

**Response** (200):
```json
{
  "message": "User deleted successfully"
}
```

---

## Tenant Endpoints

### POST /api/v1/tenant
Create a new tenant organization.

**Auth**: Public

**Request Body**:
```json
{
  "name": "Organization Name",
  "slug": "org-name",
  "subdomain": "org",
  "domain": "org.com",
  "logo": "https://...",
  "favicon": "https://...",
  "primaryColor": "#2563eb",
  "secondaryColor": "#1e40af",
  "status": "TRIAL",
  "config": {}
}
```

**Response** (201): Created tenant object

---

### GET /api/v1/tenant/:id
Get tenant details.

**Auth**: JWT

**Response** (200): Tenant with user/role count

---

### PATCH /api/v1/tenant/:id
Update tenant branding and configuration.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Response** (200): Updated tenant object

---

### DELETE /api/v1/tenant/:id
Soft delete tenant.

**Auth**: JWT + Roles (super_admin)

**Response** (200):
```json
{
  "message": "Tenant deleted successfully"
}
```

---

### GET /api/v1/tenant/resolve/:subdomain
Resolve a tenant by subdomain.

**Auth**: Public

**Response** (200): Tenant object

---

## RBAC Endpoints

### POST /api/v1/rbac/roles
Create a new role.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Request Body**:
```json
{
  "name": "Editor",
  "slug": "editor",
  "description": "Can edit content",
  "isSystem": false
}
```

**Response** (201): Created role object

---

### GET /api/v1/rbac/roles
List all roles for current tenant.

**Auth**: JWT

**Response** (200): Array of role objects

---

### PATCH /api/v1/rbac/roles/:id
Update a role.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Response** (200): Updated role object

---

### POST /api/v1/rbac/roles/:id/permissions
Assign permissions to a role.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Request Body**:
```json
{
  "permissionIds": ["uuid1", "uuid2"]
}
```

**Response** (200): Updated role with permissions

---

### GET /api/v1/rbac/permissions
Get all available permissions.

**Auth**: JWT

**Response** (200): Array of permission objects

---

## OTP Endpoints

### POST /api/v1/otp/generate
Generate a new OTP for the current user.

**Auth**: JWT

**Response** (201):
```json
{
  "message": "OTP sent successfully",
  "expiresAt": "2024-01-01T00:05:00.000Z"
}
```

---

### POST /api/v1/otp/verify
Verify an OTP code.

**Auth**: Public

**Request Body**:
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response** (200):
```json
{
  "message": "Email verified successfully"
}
```

---

### POST /api/v1/otp/resend
Resend OTP code (with cooldown).

**Auth**: JWT

**Response** (201):
```json
{
  "message": "OTP resent successfully",
  "expiresAt": "2024-01-01T00:05:00.000Z"
}
```

---

## Audit Endpoints

### GET /api/v1/audit
List audit logs with filtering.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `action` (enum: CREATE, UPDATE, DELETE, LOGIN, LOGOUT, VERIFY_OTP, RESET_PASSWORD, EXPORT, IMPORT)
- `entity` (string)
- `userId` (string)
- `startDate` (ISO date string)
- `endDate` (ISO date string)

**Response** (200): Paginated audit logs

---

## Settings Endpoints

### GET /api/v1/settings
Get all settings for current tenant.

**Auth**: JWT + Roles (super_admin, tenant_owner, manager)

**Response** (200): Array of setting objects

---

### GET /api/v1/settings/:key
Get a specific setting by key.

**Auth**: JWT + Roles (super_admin, tenant_owner, manager)

**Response** (200): Setting object

---

### PUT /api/v1/settings/:key
Set or update a setting.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Request Body**:
```json
{
  "value": "any-json-value"
}
```

**Response** (200): Setting object

---

### DELETE /api/v1/settings/:key
Delete a setting.

**Auth**: JWT + Roles (super_admin, tenant_owner)

**Response** (200):
```json
{
  "message": "Setting deleted successfully"
}
```
