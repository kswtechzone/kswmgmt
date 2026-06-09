# KSWMS Frontend Architecture

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js 14 (App Router) | Framework, routing, SSR/SSG |
| TypeScript | Type safety |
| Tailwind CSS | Utility-first styling |
| Zustand | Client state management |
| TanStack Query | Server state, caching, mutations |
| React Hook Form + Zod | Form handling + validation |
| Axios | HTTP client |
| Framer Motion | Animations |
| Lucide React | Icons |
| next-themes | Dark/light mode |
| clsx + tailwind-merge | Class name utilities |

## App Router Structure

```
app/
├── layout.tsx              # Root layout (ThemeProvider, QueryProvider)
├── page.tsx                # Marketing homepage
├── robots.ts               # SEO robots config
├── sitemap.ts             # SEO sitemap
├── auth/
│   ├── layout.tsx          # Auth layout (centered card)
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── verify-otp/
│   │   └── page.tsx
│   ├── forgot-password/
│   │   └── page.tsx
│   └── reset-password/
│       └── page.tsx
├── dashboard/
│   ├── layout.tsx          # Dashboard layout (sidebar, header)
│   ├── dashboard/
│   │   └── page.tsx        # Main dashboard
│   ├── profile/
│   │   └── page.tsx
│   └── settings/
│       └── page.tsx
└── marketing/
    ├── layout.tsx
    ├── about/
    ├── blog/
    ├── contact/
    ├── faq/
    ├── features/
    ├── pricing/
    ├── privacy/
    └── terms/
```

## Page Routes Table

| Route | Type | Auth | Description |
|-------|------|------|-------------|
| `/` | Public | No | Marketing homepage |
| `/marketing/features` | Public | No | Features page |
| `/marketing/pricing` | Public | No | Pricing page |
| `/marketing/about` | Public | No | About page |
| `/marketing/contact` | Public | No | Contact page |
| `/marketing/faq` | Public | No | FAQ page |
| `/marketing/blog` | Public | No | Blog |
| `/marketing/privacy` | Public | No | Privacy policy |
| `/marketing/terms` | Public | No | Terms of service |
| `/auth/login` | Public | No | Login form |
| `/auth/register` | Public | No | Registration form |
| `/auth/verify-otp` | Public | No | OTP verification |
| `/auth/forgot-password` | Public | No | Forgot password |
| `/auth/reset-password` | Public | No | Reset password |
| `/dashboard` | Protected | Yes | Main dashboard |
| `/dashboard/profile` | Protected | Yes | User profile |
| `/dashboard/settings` | Protected | Yes | Tenant settings |

## Component Library

### Layout Components (`components/layout/`)
- `Header` — Main navigation header
- `Footer` — Site footer

### Marketing Components (`components/marketing/`)
- `Hero` — Landing hero section
- `FeaturesGrid` — Feature showcase grid
- `Testimonials` — Customer testimonials
- `PricingCards` — Pricing tier cards
- `CTASection` — Call-to-action banner
- `FAQAccordion` — FAQ accordion

### UI Components (`components/ui/`)
- Shared primitives (Button, Input, Card, Modal, etc.)

### Feature Components (`src/features/`)
- `auth/` — Auth-specific components (login form, register form, etc.)

## State Management

### Zustand Stores (`src/stores/`)

#### Auth Store (`auth-store.ts`)
```typescript
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  checkAuth: () => void;
}
```
- Persisted to `localStorage` via `zustand/middleware/persist`
- Token stored in `localStorage` under `auth_token` key
- `checkAuth()` runs on app mount to restore session

#### Theme Store (`theme-store.ts`)
```typescript
interface ThemeState {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: Theme) => void;
}
```
- Persisted to `localStorage` under `theme-storage`
- Defaults to `'system'` (respects OS preference)

## Data Fetching

### Axios Instance (`src/lib/api.ts`)
- Base URL from `NEXT_PUBLIC_API_URL` env variable
- 15-second timeout
- Request interceptor: attaches `Authorization: Bearer <token>` header
- Response interceptor: handles 401 by clearing token and redirecting to login

### TanStack Query (`QueryProvider`)
- Wraps entire app in `QueryClientProvider`
- Provides React Query context for all server state
- Query client configured in `src/providers/query-provider.tsx`

## Authentication Flow in Frontend

```
1. User visits /auth/login
2. Submits credentials → POST /api/v1/auth/login
3. Server sets httpOnly cookies (access_token, refresh_token)
4. Response includes accessToken in body
5. Store token in localStorage (auth_token)
6. Update Zustand auth store (user, isAuthenticated)
7. Redirect to /dashboard
8. AuthProvider on mount calls GET /api/auth/me to validate session
```

## Protected Routes

- Dashboard pages check `isAuthenticated` from Zustand store
- Unauthenticated users redirected to `/auth/login`
- AuthProvider (`src/providers/auth-provider.tsx`) validates session on mount
- Next.js middleware can also enforce route protection at edge level

## Theme System

- Uses `next-themes` for dark mode with Tailwind CSS `class` strategy
- Default theme: `system` (follows OS preference)
- Toggle available in dashboard header
- Tailwind config defines brand color palette:
  - `brand` (primary blue) — 50 through 950
  - `secondary` (accent blue) — 50 through 950
- Dark mode classes: `dark:` prefix

## Marketing Pages Structure

The marketing site lives under `app/marketing/` with its own layout. Pages include About, Blog, Contact, FAQ, Features, Pricing, Privacy Policy, and Terms of Service. The homepage (`app/page.tsx`) includes:

```
<Header />
<Hero />                  <!-- Hero section with CTA -->
<FeaturesGrid />          <!-- Feature highlights -->
<Testimonials />          <!-- Social proof -->
<PricingCards />          <!-- Pricing tiers -->
<CTASection />            <!-- Bottom CTA -->
<FAQAccordion />          <!-- FAQ -->
<Footer />
```

## Dashboard Structure

The dashboard lives under `app/dashboard/` with a dedicated layout providing sidebar navigation and header. Sections include:

- `/dashboard` — Main analytics overview
- `/dashboard/profile` — User profile management
- `/dashboard/settings` — Tenant configuration settings

## Key Conventions

- **File naming**: kebab-case for files, PascalCase for components
- **Imports**: Use `@/` alias for `src/` directory
- **Types**: Defined inline or in `packages/types/`
- **CSS**: Tailwind utility classes only (no CSS modules)
- **Forms**: React Hook Form + Zod schemas for validation
- **Animations**: Framer Motion for micro-interactions
