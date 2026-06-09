# Contributing to KSWMS

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm >= 8 (`npm install -g pnpm`)
- Docker (for PostgreSQL + Redis)
- Git

### Setup

```bash
# 1. Fork and clone the repository
git clone https://github.com/your-username/kswms.git
cd kswms

# 2. Install dependencies
pnpm install

# 3. Start infrastructure
pnpm docker:dev

# 4. Set up database
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 5. Start development
pnpm dev
```

## Development Workflow

### Branch Strategy

- `main` — Production-ready code
- `develop` — Integration branch
- `feature/*` — New features (branch from `develop`)
- `fix/*` — Bug fixes (branch from `develop`)
- `docs/*` — Documentation updates

```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

### Commit Often

Make small, focused commits. Each commit should represent a single logical change.

### Keep Updated

```bash
git checkout develop
git pull origin develop
git checkout your-feature-branch
git rebase develop
```

### Open a Pull Request

- Push your branch: `git push origin feature/your-feature-name`
- Open a PR against `develop`
- Fill out the PR template

## Code Style

### TypeScript

- Use TypeScript for all new code (strict mode)
- Define types/interfaces for all function parameters and returns
- Use `interface` for objects, `type` for unions/primitives
- Avoid `any` — use `unknown` if type is truly unknown

### Naming Conventions

| Convention | Rule | Example |
|------------|------|---------|
| Files | kebab-case | `auth.service.ts` |
| Classes | PascalCase | `AuthService` |
| Functions | camelCase | `generateTokens()` |
| Variables | camelCase | `accessToken` |
| Constants | UPPER_SNAKE_CASE | `JWT_ACCESS_SECRET` |
| Interfaces | PascalCase with `I` prefix (optional) | `UserInterface` |
| Types | PascalCase | `JwtPayload` |
| Enums | PascalCase | `TenantStatus` |
| Enum Values | UPPER_SNAKE_CASE | `TENANT_OWNER` |
| DTOs | PascalCase + `Dto` suffix | `RegisterDto` |
| Decorators | camelCase | `@currentUser()` |

### Imports Order

1. External dependencies (e.g., `@nestjs/common`)
2. Internal modules (`../../module/service`)
3. Relative imports (`./dto/register.dto`)

### Formatting

- Use Prettier with project config (`.prettierrc`)
- Single quotes
- Semicolons required
- 2-space indentation
- 100 character line width

```bash
pnpm format
```

### Linting

```bash
pnpm lint
```

ESLint is configured for both backend (TypeScript) and frontend (Next.js) with appropriate rule sets.

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting (no code change) |
| `refactor` | Code restructuring |
| `perf` | Performance improvement |
| `test` | Adding/updating tests |
| `chore` | Build/config changes |
| `ci` | CI/CD changes |

### Scopes

| Scope | Area |
|-------|------|
| `auth` | Authentication module |
| `users` | Users module |
| `tenant` | Tenant module |
| `rbac` | RBAC module |
| `mail` | Mail module |
| `otp` | OTP module |
| `audit` | Audit module |
| `settings` | Settings module |
| `notifications` | Notifications module |
| `frontend` | Frontend app |
| `backend` | Backend app |
| `packages` | Shared packages |
| `infra` | Infrastructure |
| `docs` | Documentation |
| `deps` | Dependencies |

### Examples

```
feat(auth): add refresh token rotation
fix(users): handle duplicate email gracefully
docs(api): add rate limiting documentation
refactor(backend): extract tenant resolution to middleware
feat(frontend): add dark mode toggle
chore(deps): upgrade prisma to 5.10
```

## Pull Request Process

1. Ensure your code passes linting and tests
2. Update documentation if needed
3. Write a clear PR description explaining:
   - What problem is solved
   - How it's solved
   - Any breaking changes
   - Screenshots for UI changes
4. Request review from maintainers
5. Address review feedback
6. Squash merge into `develop`

### PR Title Format

Same as commit convention: `type(scope): description`

### PR Template

```markdown
## Description
[Brief description of changes]

## Type of Change
- [ ] feat (new feature)
- [ ] fix (bug fix)
- [ ] docs (documentation)
- [ ] refactor (code change)
- [ ] test (tests)
- [ ] chore (build/config)

## How Has This Been Tested?
[ ] Unit tests
[ ] Integration tests
[ ] Manual testing

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] No new warnings
```

## Testing Guidelines

### Backend Tests

- **Framework**: Jest
- **Location**: `apps/backend/test/`
- **Naming**: `*.spec.ts` for unit, `*.e2e-spec.ts` for e2e

```bash
# Run backend tests
cd apps/backend
pnpm test

# Run e2e tests
pnpm test:e2e
```

### Frontend Tests

- **Framework**: Jest + React Testing Library (planned)
- **Location**: `apps/frontend/__tests__/`

### Test Coverage

- Cover all service methods
- Cover controllers (integration)
- Cover guards and middleware
- Mock external services (Prisma, Redis, Mail)
- Write tests before fixing bugs (regression testing)

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test -- --coverage

# Run specific test file
pnpm test -- auth.service.spec.ts
```

## Project Structure Guidelines

### Adding a New Module (Backend)

1. Create module directory: `src/modules/your-module/`
2. Create files: `your-module.module.ts`, `your-module.controller.ts`, `your-module.service.ts`
3. Create `dto/` directory for DTOs
4. Register module in `app.module.ts`
5. Add routes to controller
6. Add Swagger decorators for API docs

### Adding a New Page (Frontend)

1. Create page directory in `app/` (e.g., `app/dashboard/reports/`)
2. Create `page.tsx` with the page component
3. Add to navigation if needed
4. Use existing stores/providers for state

## Documentation

- Keep docs in `docs/` directory
- Update README.md for significant changes
- Document all new API endpoints in `docs/API.md`
- Add Swagger decorators to all controller endpoints
- Use markdown with appropriate formatting

## Questions?

Open an issue on GitHub or reach out to the maintainers.
