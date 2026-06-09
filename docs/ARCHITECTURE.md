# KSWMS Architecture

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        DNS / CDN                             │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                      Nginx (Reverse Proxy)                    │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  kswms.cloud  │  *.kswms.cloud  │  api.kswms.cloud      │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────┬────────────────────┬──────────────────┬──────────────┘
         │                    │                  │
┌────────▼────────┐  ┌───────▼────────┐  ┌─────▼─────────────┐
│  Next.js (3000)  │  │  NestJS (4000) │  │  WebSocket (4000)  │
│  Marketing Site  │  │  API Server    │  │  Real-time         │
│  Dashboard       │  │  Modules       │  │  Notifications     │
└────────┬────────┘  └───────┬────────┘  └────────────────────┘
         │                   │
         └────────┬──────────┘
                  │
┌─────────────────▼────────────────────────────────────────┐
│                    Internal Network                         │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │  PostgreSQL  │  │    Redis     │  │  BullMQ Queues    │ │
│  │   (5432)     │  │   (6379)     │  │  (via Redis)      │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
└───────────────────────────────────────────────────────────┘
```

## Modular Monolith Pattern

KSWMS uses a **Modular Monolith** — a single deployable unit with logically separated modules. This approach provides the simplicity of a monolith with the organizational benefits of microservices:

- **Single deployment** — no distributed system complexity
- **Shared database** — consistent transactions via Prisma
- **Module boundaries** — clear domain separation via NestJS modules
- **Future extraction** — any module can be split into a microservice if needed

### Module Dependency Rules

- Modules communicate through **event emitters** (decoupled)
- Direct imports only allowed for shared/common modules
- No circular dependencies between modules
- Each module owns its domain logic and DTOs

## Clean Architecture Layers

```
┌────────────────────────────────────────────────────────┐
│                   Presentation Layer                     │
│  Controllers, Guards, Decorators, Middleware             │
│  (HTTP concerns, request validation, auth)               │
├────────────────────────────────────────────────────────┤
│                   Application Layer                      │
│  Services, DTOs, Use Cases                              │
│  (business workflow orchestration)                       │
├────────────────────────────────────────────────────────┤
│                   Domain Layer                           │
│  Entities, Value Objects, Domain Events, Interfaces     │
│  (core business logic, no external dependencies)         │
├────────────────────────────────────────────────────────┤
│                   Infrastructure Layer                   │
│  Prisma Service, Redis Module, Mail Service, Queue      │
│  (external concerns, DB, cache, email, queuing)         │
└────────────────────────────────────────────────────────┘
```

## Module Dependency Graph

```
                    ┌──────────────┐
                    │  AppModule   │
                    │  (Orchestrator)│
                    └──────┬───────┘
           ┌───────────────┼───────────────┐
           │               │               │
┌──────────▼────┐  ┌───────▼───────┐  ┌────▼────────┐
│   AuthModule  │  │  TenantModule │  │  UsersModule │
│  (JWT, OTP)   │  │  (Multi-ten.)│  │  (CRUD)      │
└───────┬───────┘  └───────┬───────┘  └──────┬───────┘
        │                  │                  │
┌───────▼───────┐  ┌───────▼───────┐  ┌──────▼────────┐
│   OtpModule   │  │  RbacModule   │  │ SettingsModule │
│  (Codes/Ver.) │  │  (Roles/Perm.)│  │  (Config)      │
└───────┬───────┘  └───────┬───────┘  └────────────────┘
        │                  │
┌───────▼───────┐  ┌───────▼───────┐
│   MailModule  │  │  AuditModule  │
│  (Queue/Email)│  │  (Logging)    │
└───────┬───────┘  └───────────────┘
        │
┌───────▼────────────────┐
│  NotificationsModule    │
│  (Queue/Push/In-app)    │
└────────────────────────┘

Shared Infrastructure (imported by all):
┌─────────────┐  ┌──────────┐  ┌───────────┐
│ PrismaModule│  │ RedisMod │  │EventEmitt.│
│  (DB)       │  │  (Cache) │  │  (Events) │
└─────────────┘  └──────────┘  └───────────┘
```

## Data Flow Diagrams

### Authentication Flow

```
Client                  NestJS Server              Database / Redis
  │                          │                          │
  │  POST /auth/register     │                          │
  │─────────────────────────►│                          │
  │                          │  Check email uniqueness  │
  │                          ├─────────────────────────►│
  │                          │◄─────────────────────────│
  │                          │                          │
  │                          │  Hash password (bcrypt)  │
  │                          │  Create user + OTP       │
  │                          ├─────────────────────────►│
  │                          │◄─────────────────────────│
  │                          │                          │
  │                          │  Emit USER_REGISTERED    │
  │                          │  Emit OTP_GENERATED      │
  │                          │   (MailModule picks up)  │
  │                          │                          │
  │◄─────────────────────────│                          │
  │  { id, email, message }  │                          │
```

### Login Flow

```
Client                  NestJS Server              Database / Redis
  │                          │                          │
  │  POST /auth/login        │                          │
  │─────────────────────────►│                          │
  │                          │  Find user by email      │
  │                          ├─────────────────────────►│
  │                          │◄─────────────────────────│
  │                          │                          │
  │                          │  Verify password (bcrypt)│
  │                          │  Check account status    │
  │                          │                          │
  │                          │  Generate JWT tokens     │
  │                          │  Create session          │
  │                          ├─────────────────────────►│
  │                          │                          │
  │  Set cookies:            │                          │
  │  access_token (15m)      │                          │
  │  refresh_token (7d)      │                          │
  │◄─────────────────────────│                          │
  │  { user, accessToken }   │                          │
```

## Tenant Isolation Strategy

- **Row-level isolation** via `tenantId` foreign key on every tenant-scoped table
- **Middleware** extracts tenant from `x-tenant-id` header or subdomain
- **Queries** scoped by middleware-injected tenant context
- **No shared data** across tenants — all queries filtered by `tenantId`
- **Unique constraints** scoped per tenant (e.g., `@@unique([slug, tenantId])`)

## Event-Driven Architecture

```
┌─────────┐      Events       ┌─────────────┐      Actions
│ Module A │─────┬────────────►│ EventEmitter │────┬──────────►┌──────────┐
└─────────┘     │             └─────────────┘    │           │ Module B │
               │                                 │           └──────────┘
          Event Types:                            │
          user.registered                         ├──────────►┌──────────┐
          otp.generated                           │           │ MailMod  │
          user.verified                           │           └──────────┘
          user.logged_in                          │
          user.logged_out                         ├──────────►┌──────────┐
          password.reset_requested                │           │ AuditMod │
          password.reset_completed                │           └──────────┘
                                                  │
                                                  └──────────►┌──────────┐
                                                              │NotifyMod │
                                                              └──────────┘
```

## Queue Architecture

```
┌──────────┐    BullMQ    ┌──────────────┐    Process    ┌──────────────┐
│ Client   │─────────────►│  Redis Queue  │──────────────►│  Mail Worker  │
│ Service  │              │   "emails"    │              │  (Nodemailer) │
└──────────┘              └──────────────┘              └──────────────┘
                                  │
┌──────────┐    BullMQ    ┌───────▼────────┐   Process   ┌──────────────┐
│ Client   │─────────────►│  Redis Queue    │───────────►│ Notify Worker │
│ Service  │              │ "notifications" │            │ (Email/Push)  │
└──────────┘              └────────────────┘            └──────────────┘
```

## Technology Decisions

| Decision | Rationale |
|----------|-----------|
| **Modular Monolith** | Lower operational complexity than microservices; modules can be extracted later |
| **NestJS** | Opinionated framework with module system, DI, guards, interceptors matching Clean Architecture |
| **Prisma** | Type-safe queries, migrations, schema-first approach, excellent DX |
| **BullMQ** | Redis-backed queue with scheduling, retries, rate limiting — reliable async processing |
| **Zustand** | Lightweight state management with persistence middleware, no boilerplate |
| **TanStack Query** | Declarative server state synchronization, caching, invalidation |
| **Nginx** | Reverse proxy, SSL termination, subdomain routing, rate limiting, static caching |
