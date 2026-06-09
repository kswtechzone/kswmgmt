# KSWMS Event-Driven Architecture

## Overview

KSWMS uses **NestJS Event Emitter** (`@nestjs/event-emitter`) for internal event-driven communication between modules. Events are published synchronously within the same process — this keeps the architecture simple while maintaining loose coupling between modules.

For async/background processing, **BullMQ** queues are used (email sending, notifications).

## Event Configuration

```typescript
EventEmitterModule.forRoot({
  wildcard: true,
  delimiter: '.',
  maxListeners: 20,
});
```

## Event Types

All event types are defined in `src/events/event-types.ts`:

| Constant | Event String | Description |
|----------|-------------|-------------|
| `USER_REGISTERED` | `user.registered` | New user registered |
| `OTP_GENERATED` | `otp.generated` | OTP code generated |
| `USER_VERIFIED` | `user.verified` | Email verified via OTP |
| `USER_LOGGED_IN` | `user.logged_in` | User logged in |
| `USER_LOGGED_OUT` | `user.logged_out` | User logged out |
| `PASSWORD_RESET_REQUESTED` | `password.reset_requested` | Password reset email sent |
| `PASSWORD_RESET_COMPLETED` | `password.reset_completed` | Password successfully reset |

## Event Payloads

### USER_REGISTERED

```typescript
interface UserRegisteredEvent {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tenantId: string;
  timestamp: Date;
}
```

| Field | Type | Description |
|-------|------|-------------|
| userId | string | Newly created user ID |
| email | string | User's email address |
| firstName | string? | User's first name |
| lastName | string? | User's last name |
| tenantId | string | Tenant the user belongs to |
| timestamp | Date | When the event occurred |

**Published by**: AuthModule (on successful registration)
**Consumed by**: MailModule (send welcome email), AuditModule (log registration)

---

### OTP_GENERATED

```typescript
interface OTPGeneratedEvent {
  userId: string;
  email: string;
  otpCode: string;
  type: string;
  expiresAt: Date;
  timestamp: Date;
}
```

| Field | Type | Description |
|-------|------|-------------|
| userId | string | User requesting OTP |
| email | string | User's email |
| otpCode | string | The generated OTP code |
| type | string | OTP purpose (EMAIL_VERIFICATION) |
| expiresAt | Date | When the OTP expires |
| timestamp | Date | Event timestamp |

**Published by**: AuthModule (on registration), OtpModule (on generate/resend)
**Consumed by**: MailModule (send OTP email)

---

### USER_VERIFIED

```typescript
interface UserVerifiedEvent {
  userId: string;
  email: string;
  verifiedAt: Date;
  timestamp: Date;
}
```

| Field | Type | Description |
|-------|------|-------------|
| userId | string | Verified user ID |
| email | string | User's email |
| verifiedAt | Date | When verification happened |
| timestamp | Date | Event timestamp |

**Published by**: AuthModule (on successful OTP verification)
**Consumed by**: AuditModule (log email verification)

---

### USER_LOGGED_IN

```typescript
interface UserLoggedInEvent {
  userId: string;
  email: string;
  tenantId: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}
```

| Field | Type | Description |
|-------|------|-------------|
| userId | string | Logged in user ID |
| email | string | User's email |
| tenantId | string | User's tenant |
| ipAddress | string? | Request IP address |
| userAgent | string? | Browser user agent |
| timestamp | Date | Event timestamp |

**Published by**: AuthModule (on successful login)
**Consumed by**: AuditModule (log login), NotificationsModule (login alert)

---

### USER_LOGGED_OUT

```typescript
interface UserLoggedOutEvent {
  userId: string;
  timestamp: Date;
}
```

**Published by**: AuthModule (on logout)
**Consumed by**: AuditModule (log logout)

---

### PASSWORD_RESET_REQUESTED

```typescript
interface PasswordResetRequestedEvent {
  userId: string;
  email: string;
  resetToken: string;
  timestamp: Date;
}
```

**Published by**: AuthModule (on forgot-password request)
**Consumed by**: MailModule (send password reset email)

---

### PASSWORD_RESET_COMPLETED

```typescript
interface PasswordResetCompletedEvent {
  userId: string;
  email: string;
  timestamp: Date;
}
```

**Published by**: AuthModule (on successful password reset)
**Consumed by**: MailModule (send confirmation), AuditModule (log reset)

## Event Flow Diagram

```
┌─────────────┐    publish event     ┌───────────────┐
│  AuthModule  │─────────────────────►│  EventEmitter  │
│  (Producer)   │                     └───────┬───────┘
└─────────────┘                               │
                                              │ notify listeners
                                              │
                    ┌─────────────────────────┼────────────────────┐
                    │                         │                    │
                    ▼                         ▼                    ▼
            ┌──────────────┐         ┌──────────────┐     ┌───────────────┐
            │  MailModule   │         │  AuditModule  │     │ NotifyModule  │
            │  (Listener)   │         │  (Listener)   │     │  (Listener)   │
            └──────────────┘         └──────────────┘     └───────────────┘
                    │                                             │
                    ▼                                             ▼
            ┌──────────────┐                              ┌───────────────┐
            │  BullMQ Queue │                              │  Notify Queue │
            │  "emails"     │                              │               │
            └──────────────┘                              └───────────────┘
```

## Event-Triggered Actions

| Event | Action | Module | Async? |
|-------|--------|--------|--------|
| USER_REGISTERED | Send welcome email | MailModule | Yes (BullMQ) |
| USER_REGISTERED | Log registration | AuditModule | No |
| OTP_GENERATED | Send OTP email | MailModule | Yes (BullMQ) |
| USER_VERIFIED | Log verification | AuditModule | No |
| USER_LOGGED_IN | Log login | AuditModule | No |
| USER_LOGGED_IN | Send login notification | NotificationsModule | Yes (BullMQ) |
| USER_LOGGED_OUT | Log logout | AuditModule | No |
| PASSWORD_RESET_REQUESTED | Send reset email | MailModule | Yes (BullMQ) |
| PASSWORD_RESET_COMPLETED | Send confirmation | MailModule | Yes (BullMQ) |
| PASSWORD_RESET_COMPLETED | Log password reset | AuditModule | No |

## Adding New Events

### 1. Define Event Type

Add to `src/events/event-types.ts`:

```typescript
export const EventTypes = {
  // ... existing events
  USER_UPDATED: 'user.updated',
} as const;

export interface UserUpdatedEvent {
  userId: string;
  email: string;
  changes: Record<string, any>;
  timestamp: Date;
}
```

### 2. Publish Event

In the service where the action occurs:

```typescript
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EventTypes } from '../../events/event-types';

@Injectable()
export class UsersService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async update(id: string, dto: UpdateUserDto, tenantId: string) {
    const user = await this.prisma.user.update({ ... });

    this.eventEmitter.emit(EventTypes.USER_UPDATED, {
      userId: user.id,
      email: user.email,
      changes: dto,
      timestamp: new Date(),
    });

    return user;
  }
}
```

### 3. Listen for Event

In the consuming module:

```typescript
import { OnEvent } from '@nestjs/event-emitter';
import { EventTypes } from '../../events/event-types';

@Injectable()
export class AuditService {
  @OnEvent(EventTypes.USER_UPDATED)
  handleUserUpdated(payload: UserUpdatedEvent) {
    // Log to audit_logs table
    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'users',
        entityId: payload.userId,
        metadata: payload.changes,
        userId: payload.userId,
        tenantId: payload.tenantId,
      },
    });
  }
}
```

### 4. Register Listener

Ensure the consuming module is imported in `app.module.ts` so NestJS registers the listener:

```typescript
@Module({
  imports: [
    // ... other modules
    AuditModule,  // Contains the listener
  ],
})
```

## Queue Architecture vs Events

| Feature | Event Emitter | BullMQ Queue |
|---------|---------------|--------------|
| **Nature** | Synchronous | Asynchronous |
| **Persistence** | In-memory | Redis-backed |
| **Retry** | No | Yes (configurable) |
| **Delay** | No | Yes |
| **Use for** | Audit logging, triggering queues | Email sending, notifications |
| **Error handling** | Propagates to caller | Retries with backoff |

**Pattern**: Events trigger queued jobs. For example, `USER_REGISTERED` event is handled by MailModule which adds a job to the `emails` BullMQ queue. The queue worker processes the email asynchronously with retry logic.
