# MyWedding

Wedding planning marketplace frontend built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Better Auth, TanStack Query, React Hook Form + Zod, and Sonner.

All business data — services, bookings, subscriptions, Stripe payments, dashboards, admin actions, and image uploads — comes from the separate Express + MongoDB backend in `../mywedding-server`. This app owns Better Auth (`/api/auth/[...all]`) and a thin same-origin transport proxy (`/api/backend/[...path]`) that forwards browser requests to the backend with Better Auth-issued JWT bearer tokens. There are no local business API routes or Mongo repositories in this repo.

## Requirements

- Node.js 20+ (Next.js 16)
- A MongoDB deployment reachable by Better Auth (database name `mywedding` is fixed)
- The Express backend running (default `http://localhost:8000`)
- Matching `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in both this app and the backend `.env` (the backend verifies JWTs issued here)
- `CLIENT_URL=http://localhost:3000` in the backend `.env` so CORS allows this origin

## Setup

```bash
npm install
cp .env.example .env    # fill in the values
npm run dev             # http://localhost:3000
```

Start MongoDB and the backend (`../mywedding-server`) before using any data-backed page.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Signs Better Auth sessions and the JWTs verified by the backend. Must match the backend. |
| `BETTER_AUTH_URL` | Yes | Public origin of this app; also the JWT issuer the backend expects. |
| `BETTER_AUTH_DB_URI` | Yes | MongoDB URI for Better Auth collections (`user`, `session`, `account`) in the `mywedding` database. |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend used server-side by the `/api/backend` proxy (e.g. `http://localhost:8000`). Browser requests stay same-origin, so CORS/host/port mismatches do not break API calls. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | Both required to enable Google sign-in. Redirect URI: `http://localhost:3000/api/auth/callback/google`. |
| `SEED_EMAIL` / `SEED_PASSWORD` / `SEED_NAME` | No | Overrides for `npm run seed:admin`. |

ImgBB and Stripe credentials live **only** in the backend `.env`. No secret is exposed through a `NEXT_PUBLIC_*` variable.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Turbopack dev server on port 3000. |
| `npm run build` | Production build into `.next/`. |
| `npm run start` | Serve the production build. |
| `npm run lint` | ESLint (flat config; `next lint` no longer exists). |
| `npx tsc --noEmit` | Typecheck. There is no test runner yet. |
| `npm run seed:admin` | Creates `staff@mywedding.app` (or `SEED_EMAIL`) through `/api/auth/sign-up/email`, then promotes it to `admin` in the `user` collection. Requires `npm run dev` on port 3000 and `BETTER_AUTH_DB_URI`. |

Before finishing changes, run:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

## Architecture

### Auth and API client

- `src/lib/auth.ts` configures Better Auth with the MongoDB adapter (`@better-auth/mongo-adapter`) and the `jwt()` plugin. The JWT payload is intentionally minimal (`email`, `name`, `role` plus standard `sub`/issuer/expiry claims) so large profile images never inflate the `Authorization` header and trigger HTTP 431. Session cookie caching is disabled so full user records are not stored in cookies; JWTs from `/api/auth/token` are **not** used as session cookies.
- `GET /api/auth/token` (provided by the `jwt()` plugin, session-authenticated) mints a short-lived JWT for the Express backend.
- `src/app/api/backend/[...path]/route.ts` is a transport-only proxy. It forwards method, query string, body (including multipart uploads), `Authorization`, and `Content-Type` to `NEXT_PUBLIC_API_URL` server-side and returns the backend response. No business logic or data storage lives there; it eliminates browser CORS/origin issues and returns a clear `502` when the backend is unreachable.
- `src/lib/api-client.ts` is the single API client. It calls the same-origin `/api/backend/*` proxy, fetches and caches the token from `/api/auth/token`, refreshes it when needed, sends `Authorization: Bearer <token>`, unwraps `{ error: { status, message } }` into `ApiError`, is FormData-safe, signs the user out and redirects to `/login?blocked=1` if the backend reports a blocked account, and exposes typed endpoint groups (`api.services`, `api.bookings`, `api.vendor`, `api.admin`, `api.profile`, `api.plans`, `api.subscription`, `api.payments`, `api.dashboards`).
- `src/lib/api.ts` is only a re-export shim for `src/lib/api-client.ts`.
- `role`, `isBlocked`, `subscriptionPlan`, `subscriptionExpiresAt`, and `businessName` are `input: false` in Better Auth, so clients cannot escalate privileges or self-activate Premium. Registration can only request `user` or `vendor` via `requestedRole`. Authorization is enforced by the backend on every request; page redirects are UX only.

### Pages

- **Unified dashboard:** every role (customer, vendor, admin) lands on the single `/dashboard` route and shares the same `DashboardShell` workspace/sidebar with role-aware navigation and content. The old `/vendor/dashboard` route redirects to `/dashboard`.
- **Public:** `/`, `/services`, `/services/[id]` (booking request form with React Hook Form + Zod), `/vendors`, `/about`, `/careers`, `/contact`, `/faq`, `/help`, `/checklist`, `/press`, `/privacy`, `/terms`, `/login`, `/register`.
- **Customer:** `/dashboard`, `/my-bookings` (cancel pending bookings — status becomes `cancelled`, document retained), `/profile/settings`.
- **Vendor:** `/dashboard`, `/vendor/my-services`, `/vendor/add-service` (also `?edit=<id>`), `/vendor/booking-requests`, `/vendor/subscription`, `/vendor/profile/settings`.
- **Admin:** `/dashboard`, `/dashboard/users`, `/dashboard/services`, `/dashboard/bookings`, `/dashboard/transactions`.

### Domain rules

- A service is publicly visible only when approved **and** active (`status: "active"`). New vendor services start unapproved/pending until an admin approves them and publishes them.
- Free-plan vendors may have at most **3 active services**; paid plans (Premium and above) are unlimited. This is enforced server-side; the UI displays "Up to 3 active services".
- Booking statuses are `pending | accepted | rejected | cancelled`. Vendors accept/reject pending requests; customers can cancel their own pending bookings.
- Subscription upgrades start Stripe Checkout through the backend (`POST /api/payments/checkout`), and cancellation uses `POST /api/subscription/cancel`. Both return `503` when Stripe is not configured in the backend. The page handles `?checkout=success|cancelled` redirects.

### Images

- Service photos and profile avatars are uploaded to the backend (`POST /api/upload/image`, `PATCH /api/profile/image`, or service create/update payloads), which stores them on ImgBB. The browser never holds the ImgBB key.
- Service images are stored as an `images` array of URLs; `normalizeImages` and `firstImage` still accept legacy comma-joined data URLs (split on `,\s+`), so never call `split(",")` on the legacy `image` string.

### Stack and styling

- TanStack Query (`useQuery`/`useMutation`) manages server state; `src/components/Providers.tsx` mounts the Query client and Sonner `<Toaster />`.
- Sonner (`sonner`) handles notifications. `react-hot-toast` was removed.
- Brand palette is hard-coded (`#D81B7E`/`#FA4796` magenta, `#190C24`/`#120A18` dark, `#FDFBFC` surfaces) with Manrope loaded in the root layout. No component library/theme tokens.
- Shells: one `DashboardShell` workspace for all signed-in roles with role-aware navigation (`navForRole`); `AccountShell` is a compatibility wrapper that delegates to it and exports `EmptyState`/`LoadingState`. Public marketing/legal pages use `PageLayout`/`PageHero`; destructive actions use `ConfirmDialog`.

## Backend contract and known gaps

This frontend was migrated to the existing backend routes. The following gaps are on the backend side (this repo does not modify the backend):

1. **Admin booking management:** the backend has no `GET /api/admin/bookings` list route and no admin booking mutation routes. `/dashboard/bookings` is therefore read-only and shows the most recent bookings embedded in `GET /api/dashboard/admin` (`recent.bookings`). To support full admin oversight, the backend needs:
   - `GET /api/admin/bookings?status=&limit=&offset=&sortBy=&sortOrder=` returning `{ bookings, total }`
   - `PATCH /api/admin/bookings/:id/accept|reject` (and optionally cancel/delete), admin-only.
2. **Vendor booking customer identity:** raw booking rows do not include customer name/email/image or service titles. The UI enriches service titles from the vendor's services and falls back to "Customer"/ID for the customer. Optionally enrich `GET /api/bookings/vendor` (and dashboard recent bookings) with `customer: { id, name, email, image }` and `service: { id, title, image }`.
3. **Admin users pagination:** the admin users page requests the first 100 users (`limit: 100`) and filters client-side. The backend already supports `search`, `role`, `limit`, and `offset` if server-side pagination is needed later.
4. **Legacy DB data:** any old records still living in previous local Mongo collections must be migrated server-side; the frontend no longer reads or writes them.

## Verification

- TypeScript: `npx tsc --noEmit`
- Lint: `npm run lint`
- Production build: `npm run build`
- No automated test suite is configured.
