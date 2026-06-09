# KSWMS - KSW Management System

**Enterprise Multi-Tenant SaaS Platform** for warehouse and inventory management.

## Architecture

KSWMS is built using a **Modular Monolith** architecture following **Clean Architecture** and **Domain-Driven Design** principles. The system is organized as a monorepo managed by **Turborepo** and package manager **pnpm**.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| **State** | Zustand, TanStack Query |
| **Backend** | NestJS, TypeScript |
| **ORM** | Prisma ORM |
| **Database** | PostgreSQL 16 |
| **Cache/Queue** | Redis 7, BullMQ |
| **Auth** | Passport.js, JWT, bcrypt |
| **Infra** | Docker, Nginx, PM2 |
| **CI/CD** | GitHub Actions |

### Project Structure

```
kswms/
├── apps/
│   ├── frontend/          # Next.js 14 marketing + dashboard
│   │   ├── app/           # App Router pages
│   │   ├── components/    # UI components
│   │   └── src/           # Stores, providers, lib
│   ├── backend/            # NestJS API server
│   │   ├── src/
│   │   │   ├── modules/   # Domain modules
│   │   │   ├── common/    # Shared middleware, guards, decorators
│   │   │   ├── config/    # App configuration
│   │   │   ├── events/    # Event definitions
│   │   │   └── prisma/    # Database service
│   │   └── prisma/        # Schema, migrations, seed
│   └── admin/             # Admin panel (future)
├── packages/
│   ├── ui/                # Shared UI components
│   ├── types/             # TypeScript type definitions
│   ├── config/            # Shared configuration
│   ├── utils/             # Utility functions
│   ├── shared/            # Shared business logic
│   └── database/          # Database utilities
├── infra/
│   ├── docker/            # Docker Compose (dev/prod)
│   ├── nginx/             # Nginx configs
│   ├── pm2/               # PM2 ecosystem config
│   └── github-actions/    # CI/CD workflows
└── docs/                  # Documentation
```

## Quick Start

```bash
# Prerequisites: Node.js >= 18, pnpm >= 8, Docker

# 1. Install dependencies
pnpm install

# 2. Start infrastructure (PostgreSQL + Redis)
pnpm docker:dev

# 3. Generate Prisma client
pnpm db:generate

# 4. Run database migrations
pnpm db:migrate

# 5. Seed demo data
pnpm db:seed

# 6. Start dev servers (frontend + backend)
pnpm dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/v1
- Swagger Docs: http://localhost:4000/api/docs

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@kswms.cloud | Admin@123 |
| Employee | employee@demo.com | Employee@123 |

## Documentation

Full documentation is available in the [docs/](docs/) directory:

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture, Clean Architecture layers, module dependency graph |
| [BACKEND.md](docs/BACKEND.md) | NestJS module structure, API routes, auth/OTP/tenant flows |
| [FRONTEND.md](docs/FRONTEND.md) | Next.js App Router, components, state management, data fetching |
| [DATABASE.md](docs/DATABASE.md) | ER diagram, table descriptions, indexes, relations |
| [API.md](docs/API.md) | Complete API reference with endpoints, request/response formats |
| [AUTH.md](docs/AUTH.md) | Authentication flows, JWT strategy, session management, security |
| [TENANT.md](docs/TENANT.md) | Multi-tenant architecture, isolation, subdomain resolution |
| [RBAC.md](docs/RBAC.md) | Role-based access control, permissions, guards |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deployment guide, Docker, PM2, Nginx, SSL |
| [ENV.md](docs/ENV.md) | Environment variables reference |
| [SECURITY.md](docs/SECURITY.md) | Security measures, headers, rate limiting, best practices |
| [CI_CD.md](docs/CI_CD.md) | GitHub Actions workflows |
| [CONTRIBUTING.md](docs/CONTRIBUTING.md) | Contributing guidelines, code style, PR process |
| [EVENTS.md](docs/EVENTS.md) | Event-driven architecture, event types, payloads |
