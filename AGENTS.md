<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# mywedding

Wedding planning marketplace frontend: Next.js 16 App Router, React 19, Tailwind v4, Better Auth (MongoDB adapter), TanStack Query, React Hook Form + Zod, Sonner. All business data comes from the separate Express backend at `../mywedding-server` through `src/lib/api-client.ts` using Better Auth-issued Bearer JWTs. The only Next.js route handlers are `/api/auth/[...all]` (Better Auth) and the transport-only proxy `/api/backend/[...path]` that forwards to the Express backend; there are no local business logic endpoints or local Mongo repositories. All roles share one `/dashboard` workspace. `README.md` documents setup, env vars, pages, and backend gaps.

## Commands

- `npm run dev` — Turbopack dev server at http://localhost:3000
- `npm run build` — production build (`.next/`)
- `npm run start` — serves the production build
- `npm run lint` — ESLint via flat config (`eslint.config.mjs`); `next lint` no longer exists
- `npx tsc --noEmit` — typecheck only; no test runner and no tests are configured
- `npm run seed:admin` — runs `src/scripts/seed-admin.mjs`; requires the dev server on :3000. Signs up via `/api/auth/sign-up/email`, then writes `role: "admin"`, `subscriptionPlan: "premium"`, `isBlocked: false` directly to MongoDB's singular `user` collection. Env overrides: `SEED_EMAIL`, `SEED_PASSWORD`, `SEED_NAME`.
- Before finishing any work: `npx tsc --noEmit && npm run lint && npm run build`

## Setup

- `.env` is gitignored; `.env.example` is committed with safe placeholders. Required: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URI`, `NEXT_PUBLIC_API_URL`. Optional: `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` (both needed to enable Google sign-in; redirect URI `http://localhost:3000/api/auth/callback/google`), `SEED_EMAIL`/`SEED_PASSWORD`/`SEED_NAME`.
- ImgBB and Stripe keys live only in the backend `.env`. Never add secrets as `NEXT_PUBLIC_*` variables.
- Email/password minimum length is 6 in `src/lib/auth.ts`.
- The Express backend verifies Bearer JWTs issued by this app: issuer `BETTER_AUTH_URL`, signed with the same `BETTER_AUTH_SECRET`. Keep those aligned with `mywedding-server/.env`, and keep `CLIENT_URL=http://localhost:3000` there for CORS.

## Data layer and API client

- Route handlers: `src/app/api/auth/[...all]/route.ts` (Better Auth) and `src/app/api/backend/[...path]/route.ts` (transport-only proxy forwarding method/query/body/auth headers to the Express backend at `NEXT_PUBLIC_API_URL`, default `http://localhost:8000`, and returning a JSON `502` when unreachable). The proxy avoids browser CORS/origin issues and holds no business logic or storage. `NEXT_PUBLIC_API_URL` is consumed server-side by the proxy; the browser only calls same-origin `/api/backend/*`.
- `src/lib/api-client.ts` is the single client: calls same-origin `/api/backend/*`, obtains a short-lived JWT from same-origin `GET /api/auth/token` (Better Auth `jwt()` plugin, session-authenticated), caches/refreshes it, sends `Authorization: Bearer <token>`, never sends the session cookie/JWT cache as bearer auth, unwraps backend `{ error: { status, message } }` into `ApiError` (use `getApiErrorMessage`), is FormData-safe without manual Content-Type, and exposes typed helpers (`api.services`, `api.bookings`, `api.vendor`, `api.admin`, `api.profile`, `api.plans`, `api.subscription`, `api.payments`, `api.dashboards`). On backend 401/403 with blocked-account indicators it clears the token, signs out, and redirects to `/login?blocked=1`.
- `src/lib/api.ts` is only a re-export shim for `src/lib/api-client.ts`; import `@/lib/api-client` in new code.
- Backend IDs are mixed: services/bookings/users use `_id` (ObjectId) or `id` strings; `services.vendorId`, `bookings.vendorId`, `bookings.customerId` are strings while `bookings.serviceId` is an ObjectId-like value. Always normalize via `String(...)`. Use `normalizeService`/`normalizeBooking` in `src/lib/format.ts`; backend raw docs use `serviceName`/numeric `price`/`status`/`approved`, while UI uses `title`/`price` string/`approved`/`status`.
- `src/lib/services.ts` holds UI types/helpers only (`Service`, `normalizeImages`, `parsePriceAmount`, `SERVICE_CATEGORIES`); `src/lib/format.ts` holds display/normalization helpers. `src/lib/bookings.ts` and `src/lib/auth-guard.ts` were removed.
- Backend booking statuses: `pending | accepted | rejected | cancelled`. Service statuses: `pending | active | inactive`; public visibility requires `approved: true && status: "active"`. Booking cancellation sets `cancelled` (does not delete).
- Admin booking management gap: backend has no admin booking list or mutation routes; `/dashboard/bookings` is read-only over the 5 recent bookings in `GET /api/dashboard/admin`. Document backend additions in `README.md`/final report rather than faking routes.

## Auth and roles

- `src/lib/auth.ts`: Better Auth + `@better-auth/mongo-adapter` (declared directly in `package.json`), `jwt()` plugin with a minimal `definePayload` (never embed the full user/image in the JWT), `session.cookieCache.enabled: false` to avoid oversized session cookies. `role`, `isBlocked`, `subscriptionPlan`, `subscriptionExpiresAt`, `businessName` are `input: false`. Registration accepts only `requestedRole` of `user`/`vendor` validated by `isRegistrationRole`. Never send `subscriptionPlan`/`role`/`isBlocked` from client updates.
- `src/lib/auth-client.ts` includes `inferAdditionalFields<typeof auth>()` and `jwtClient()`.
- All account pages are client components using `useSession()` with `useEffect` redirects. These are UX only; the Express backend enforces authorization. Admin mutations must come from backend admin routes.
- Roles: `user`, `vendor`, `admin` in `src/lib/roles.ts`. Workspace nav is defined once in `DashboardShell.tsx` (`navForRole`, role-aware default; `DASH_NAV` is the admin list used by admin sub-pages); `Header.tsx` has its own account dropdown menu. Keep the two in sync when adding pages. Every role's Overview links to the single `/dashboard` workspace.
- Profile edits: `PATCH /api/profile` accepts only `{ name }`; avatar upload is multipart `image` to `PATCH /api/profile/image` (backend uploads to ImgBB). Never send an `image` field in the profile JSON body. `ProfileSettingsForm.tsx` is shared by `/profile/settings` and `/vendor/profile/settings`.
- Sign out should call `clearAuthToken()` (both `SignOutButton` and auth pages/login/register already do) so cached Bearer tokens are dropped. `providers` mount a single Sonner `<Toaster />` via `src/components/Providers.tsx`; `ToastProvider.tsx` is a compatibility wrapper. `react-hot-toast` is not installed.

## Domain rules and pages

- Unified dashboard: all roles use `/dashboard` inside the same `DashboardShell` workspace with role-appropriate stats/cards and navigation. Legacy `/vendor/dashboard` is a server redirect to `/dashboard`.
- Public: `/`, `/services`, `/services/[id]`, `/vendors`, marketing/legal (`/about`, `/careers`, `/contact`, `/faq`, `/help`, `/checklist`, `/press`, `/privacy`, `/terms`), auth (`/login`, `/register`).
- Customer: `/dashboard`, `/my-bookings`, `/profile/settings`. Booking form on service detail uses React Hook Form + Zod; customers can cancel only their own pending booking (backend sets `cancelled`).
- Vendor: `/dashboard`, `/vendor/my-services` (publish/unpublish/delete; approval is admin-only), `/vendor/add-service` (create/edit via JSON `serviceName`, numeric `price`, `images`; `?edit=<id>`), `/vendor/booking-requests` (accept/reject pending via `PATCH /api/bookings/:id/accept|reject`), `/vendor/subscription` (plans from `GET /api/plans`, subscription from `GET /api/subscription`, Stripe Checkout via `POST /api/payments/checkout`, cancel via `POST /api/subscription/cancel`, billing history via `GET /api/payments/transactions`; handles `?checkout=success|cancelled`), `/vendor/profile/settings`.
- Admin: `/dashboard` (admin overview inside the same workspace), `/dashboard/users` (search/block/unblock/role; fetch first 100), `/dashboard/services` (approve/reject + publish/unpublish + delete), `/dashboard/bookings` (read-only recent 5), `/dashboard/transactions` (filter by status).
- Free-plan vendors may have at most **3 active** (approved + active) services; paid plans are unlimited. Copy should say "Up to 3 active services", not "Up to 5".
- Image uploads go through backend endpoints (`POST /api/upload/image`, `PATCH /api/profile/image`, or service payloads). `src/lib/imgbb.ts` wraps validation and the backend upload; it never holds an ImgBB key. Legacy service rows may contain data URLs joined with commas: use `normalizeImages`/`firstImage` (split on `,\s+`), never `split(",")`.

## Framework and styling

- Read `node_modules/next/dist/docs/` before using Next.js APIs. In this Next 16 codebase, `params`/`searchParams` are Promises; `middleware.ts` is replaced by `proxy.ts` (exported function `proxy`) — this repo has neither yet. `useSearchParams` must be inside a Suspense boundary (see `vendor/add-service/page.tsx`).
- `next.config.ts` enables `experimental.agentFeedback: true`. Turbopack is the default. Tailwind v4 is wired through `turbopack.rules` with `@tailwindcss/turbopack`, with no PostCSS config and no `tailwind.config.*`.
- Never edit the auto-generated `<!-- BEGIN:nextjs-* -->` block at the top of this file; `next dev` rewrites it.
- No theme tokens: brand colors are hard-coded (`#D81B7E`/`#FA4796` magenta, `#190C24`/`#120A18` dark, `#FDFBFC` account surfaces). Match existing components instead of introducing tokens or UI libraries.
- Shells: one role-aware `DashboardShell` workspace is used by every signed-in page (sidebar with `navForRole`, mobile pill nav, header actions); `AccountShell` is a thin compatibility wrapper that delegates to `DashboardShell` and exports `LoadingState`/`EmptyState`. Public marketing/legal pages use `PageLayout`/`PageHero`. Destructive actions use `ConfirmDialog`. Notifications use Sonner (`toast` from `sonner`); server state uses TanStack Query (`useQuery`/`useMutation`) and invalidations on mutations.
- `@/*` maps to `src/*`; root layout loads Manrope and wraps children with `Providers` (Query + Toaster), `Header`, and `Footer`. `framer-motion` is used on home sections.

## Dependencies

- Installed/required stack: `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, `sonner`; `@better-auth/mongo-adapter` and `dotenv` are declared. `react-hot-toast` was removed.
- `mongo-adapter` in `package.json` is unused and unrelated to `@better-auth/mongo-adapter`; do not import it.
- `src/lib/images.ts` (`createServiceImageDataUrl`) and `src/lib/avatar.ts` (`createAvatarDataUrl`) are unused legacy helpers. Registration uploads an optional avatar through `PATCH /api/profile/image` after sign-up instead of storing base64 data URLs on the user.
