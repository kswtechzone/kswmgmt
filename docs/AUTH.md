# KSWMS Authentication

## Overview

KSWMS uses a **JWT-based authentication** system with access/refresh token rotation, HTTP-only cookies, and OTP-based email verification.

## Registration Flow

```
┌─────────┐     ┌──────────┐     ┌────────┐     ┌────────┐     ┌──────────┐
│ Client  │     │AuthGuard │     │ Auth   │     │ Prisma │     │ MailQueue│
└────┬────┘     └────┬─────┘     └───┬────┘     └───┬────┘     └────┬─────┘
     │               │               │              │               │
     │ POST /register│               │              │               │
     │──────────────►│               │              │               │
     │               │ @Public()     │              │               │
     │               │──────────────►│              │               │
     │               │               │ Check email  │               │
     │               │               │─────────────►│               │
     │               │               │◄─────────────│               │
     │               │               │              │               │
     │               │               │ Hash pwd     │               │
     │               │               │(bcrypt 12)   │               │
     │               │               │ Create user  │               │
     │               │               │ (PENDING)    │               │
     │               │               │─────────────►│               │
     │               │               │◄─────────────│               │
     │               │               │              │               │
     │               │               │ Generate OTP │               │
     │               │               │ (6-digit)    │               │
     │               │               │─────────────►│               │
     │               │               │◄─────────────│               │
     │               │               │              │               │
     │               │               │ Emit         │               │
     │               │               │USER_REGISTERED              │
     │               │               │──────────────│──────────────►│
     │               │               │ Emit         │               │
     │               │               │OTP_GENERATED │               │
     │               │               │──────────────│──────────────►│
     │               │               │              │               │
     │◄──────────────│───────────────│              │               │
     │ { user, msg } │               │              │               │
```

**Steps**:
1. Client submits email, password, optional name/phone
2. Server checks email uniqueness (409 Conflict if duplicate)
3. Resolves tenant ID (from header/subdomain or default)
4. Assigns `CUSTOMER` role (lowest privilege)
5. Hashes password with bcrypt (12 salt rounds)
6. Creates user with `PENDING` status
7. Generates 6-digit OTP code (5-minute TTL)
8. Emits `USER_REGISTERED` and `OTP_GENERATED` events
9. Mail queue picks up events, sends welcome + OTP emails

## Login Flow

```
┌─────────┐             ┌──────────┐          ┌────────┐
│ Client  │             │   Auth   │          │ Prisma │
└────┬────┘             └────┬─────┘          └───┬────┘
     │                      │                     │
     │ POST /auth/login     │                     │
     │ { email, password }  │                     │
     ├─────────────────────►│                     │
     │                      │ Find user by email  │
     │                      ├────────────────────►│
     │                      │◄────────────────────│
     │                      │                     │
     │                      │ Check status        │
     │                      │ (reject if SUSPENDED│
     │                      │  or BLOCKED)        │
     │                      │                     │
     │                      │ bcrypt.compare()    │
     │                      │                     │
     │                      │ Generate tokens:    │
     │                      │ - accessToken (15m) │
     │                      │ - refreshToken (7d) │
     │                      │                     │
     │                      │ Create Session      │
     │                      │ ├─ userId           │
     │                      │ ├─ refreshToken     │
     │                      │ ├─ userAgent        │
     │                      │ ├─ ipAddress        │
     │                      │ └─ expiresAt (7d)   │
     │                      ├────────────────────►│
     │                      │                     │
     │                      │ Update lastLoginAt  │
     │                      │ Set ACTIVE if PENDING│
     │                      ├────────────────────►│
     │                      │                     │
     │                      │ Emit USER_LOGGED_IN │
     │                      │                     │
     │ Set-Cookie:          │                     │
     │  access_token (15m)  │                     │
     │  refresh_token (7d)  │                     │
     │◄─────────────────────┤                     │
     │ { user, accessToken }│                     │
```

## OTP Verification Flow

### Generating OTP
- 6-digit numeric code (100000–999999)
- Configurable TTL (default: 300 seconds / 5 minutes)
- Configurable max attempts (default: 5)
- Configurable resend cooldown (default: 60 seconds)
- OTP stored in `otp_codes` table with `isValid: true`

### Verifying OTP
1. Find user by email
2. Look up latest valid, unverified, non-expired OTP for user + code
3. If not found:
   - Check recent attempts on last OTP
   - Increment attempt counter
   - If >= maxAttempts, invalidate OTP, return "Maximum attempts exceeded"
   - Return "Invalid or expired OTP code"
4. If found: mark OTP verified, mark user verified + ACTIVE
5. Emit `USER_VERIFIED` event

### Resending OTP
- Enforces cooldown (60s) before generating new code
- Invalidates previous OTP codes for the user
- Creates new OTP record
- Emits `OTP_GENERATED` event

## JWT Token Strategy

### Access Token
- **Signed with**: `JWT_ACCESS_SECRET`
- **Expiry**: 15 minutes (configurable via `JWT_ACCESS_EXPIRES_IN`)
- **Payload**:
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "tenantId": "tenant-uuid",
  "role": "CUSTOMER",
  "iat": 1700000000,
  "exp": 1700000900
}
```

### Refresh Token
- **Signed with**: `JWT_REFRESH_SECRET`
- **Expiry**: 7 days (configurable via `JWT_REFRESH_EXPIRES_IN`)
- **Payload**: Same as access token plus `tokenId` (UUID for rotation)

### Token Extraction
Passport JWT strategy extracts tokens from:
1. `access_token` cookie (highest priority)
2. `Authorization: Bearer <token>` header

## Refresh Token Rotation

```
┌─────────┐                ┌──────────┐            ┌────────┐
│ Client  │                │   Auth   │            │ Prisma │
└────┬────┘                └────┬─────┘            └───┬────┘
     │                          │                      │
     │ POST /auth/refresh       │                      │
     │ { refreshToken } │ cookie│                      │
     ├─────────────────────────►│                      │
     │                          │ Find session by      │
     │                          │ refreshToken          │
     │                          ├─────────────────────►│
     │                          │◄─────────────────────│
     │                          │                      │
     │                          │ Check:               │
     │                          │  - Session exists?   │
     │                          │  - Session isValid?  │
     │                          │  - Not expired?      │
     │                          │                      │
     │                          │ Invalidate OLD       │
     │                          │ session (isValid=false)│
     │                          ├─────────────────────►│
     │                          │                      │
     │                          │ Generate NEW tokens  │
     │                          │ Create NEW session   │
     │                          ├─────────────────────►│
     │                          │                      │
     │ Set-Cookie (new tokens)  │                      │
     │◄─────────────────────────┤                      │
     │ { accessToken }          │                      │
```

## Session Management

- Each login creates a `Session` record
- Sessions store: userId, hashed refreshToken, userAgent, IP address
- Sessions are invalidated on:
  - Logout (explicit)
  - Token refresh (rotation)
  - Password reset (all sessions cleared)
- Expired sessions are not automatically cleaned (can add cron job)

## Forgot / Reset Password Flow

### Request Reset
1. User submits email via `POST /auth/forgot-password`
2. If email exists, generate UUID reset token
3. Hash token with bcrypt, store in `refresh_tokens` table (1-hour expiry)
4. Emit `PASSWORD_RESET_REQUESTED` event
5. Mail queue sends reset email with unhashed token link
6. Always returns same message (prevents email enumeration)

### Complete Reset
1. User submits token + new password via `POST /auth/reset-password`
2. Find all unrevoked refresh tokens
3. Compare submitted token (bcrypt.compare) against each stored hash
4. If matched and not expired:
   - Update user password (bcrypt 12 rounds)
   - Revoke reset token
   - Invalidate all active sessions for user
   - Emit `PASSWORD_RESET_COMPLETED`
5. Return success message

## Route Protection

### Backend
- **JwtAuthGuard**: Global guard on all routes (via APP_GUARD)
- **@Public()**: Decorator to bypass JWT check (register, login, etc.)
- **RolesGuard**: Checks user role against required roles
- **@Roles('super_admin', 'tenant_owner')**: Declare required roles

### Frontend
- Zustand `auth-store` tracks `isAuthenticated`
- Dashboard layout redirects to `/auth/login` if not authenticated
- AuthProvider validates session on app mount via `/auth/me`

## Security Measures

| Measure | Implementation |
|---------|---------------|
| **Password Hashing** | bcrypt, 12 salt rounds |
| **Brute Force Prevention** | Rate limiting (ThrottlerModule + Nginx) |
| **OTP Brute Force** | Max 5 attempts per code |
| **Token Rotation** | Every refresh invalidates old tokens |
| **HTTP-Only Cookies** | Access/refresh tokens not accessible to JS |
| **Secure Cookies** | `Secure` flag in production |
| **SameSite** | `Strict` in production, `Lax` in development |
| **Password Reset Token** | Single-use, 1-hour expiry, bcrypt hashed |
| **Email Enumeration** | Same response whether email exists or not |
| **Account Status Check** | Reject login for SUSPENDED/BLOCKED accounts |
| **Session Invalidation** | All sessions cleared on password reset |
