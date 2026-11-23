# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Wedding planning marketplace: public catalog + booking flow, plus customer/vendor/admin dashboards and vendor service publishing. Next.js 16 App Router, React 19, Tailwind v4, better-auth, MongoDB.

`README.md` is stock create-next-app boilerplate and `CLIENT_AUDIT.md` predates the dashboards (it claims none exist) — trust the code and this file instead.

## Commands

- `npm run dev` — Turbopack dev server at http://localhost:3000
- `npm run build` — production build into `.next/`
- `npm run start` — serve the production build
- `npm run lint` — bare `eslint` via flat config (`eslint.config.mjs`); `next lint` no longer exists
- `npx tsc --noEmit` — the only typecheck entrypoint; there is no `typecheck` script

There is no test runner and no tests. "Verify" means `npx tsc --noEmit && npm run lint && npm run build` for any route/server change.

## Setup

`.env` is gitignored. Required: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URI` (MongoDB must be reachable). `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are optional — Google sign-in is only wired when both exist. Google redirect URI: `http://localhost:3000/api/auth/callback/google`. `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_IMGBB_API_KEY` are present in `.env` but unused by `src/`.

## Data layer

The database name `mywedding` is hard-coded in every access layer; only the URI comes from `BETTER_AUTH_DB_URI`.

- `src/lib/auth.ts` — Better Auth config. Owns the `user`/`session`/`account` collections via `mongodbAdapter`. Three separate `MongoClient` instances exist (auth, services, bookings), each module-scoped and lazily created. Reuse `src/lib/services.ts` and `src/lib/bookings.ts` helpers rather than opening new clients; the admin routes inline their own client and should not be copied as a pattern.
- `src/lib/services.ts` — raw-driver repository for `services`. `toService()` maps the legacy Mongo shape (`serviceName`, numeric `price`, `status: "pending"|"active"|"inactive"`) onto the UI shape (`title`, price string, `approved`/`active` booleans). Both shapes must keep working.
- `src/lib/bookings.ts` — raw-driver repository for `bookings`. `toBooking()` normalizes documents.

IDs: a service's public `id` is its Mongo `_id` string. A booking's `id` is a `crypto.randomUUID()`. Read helpers always map documents, so compose against the interfaces rather than raw Mongo documents.

`initializeServices()` runs inside `GET /api/services` and seeds 8 demo services when the collection is empty — a side effect in a GET, kept intentionally. `initializeBookings()` exists but is never called.

Service and booking lookups often route through list helpers (`getServices`, `getVendorBookings`, `getUserBookings`) and filter in JS rather than querying by `_id`; the service detail route reuses `getServices(50)` and only returns approved + active entries. Follow that convention when adding reads.

Route handlers return `new Response(JSON.stringify(...), { status, headers: { "Content-Type": "application/json" } })` — not `NextResponse.json`. Keep the try/catch + `console.error` + 500 pattern.

## Auth and roles

- Every account page is a client component using `useSession()` and redirecting unauthenticated users in a `useEffect` (`router.push("/login")`). That is UX only: the security boundary is the API route, which calls `auth.api.getSession({ headers: await headers() })` and checks `session.user.role`.
- Roles come from `src/lib/roles.ts`: `user`, `vendor`, `admin`.
- Areas: admin `/dashboard` + `/dashboard/{users,services,transactions}`; vendor `/vendor/*`; user `/dashboard`, `/my-bookings`, `/profile/settings`.
- Registration may create only `user`/`vendor` via `requestedRole`; a `databaseHooks.user.create.before` hook derives `role`. `role` is `input: false`, so `/update-user` cannot escalate it — promote admins by editing the `users` document in MongoDB.
- Gotcha: `subscriptionPlan` is `input: true`, so `/update-user` *can* change it. The comment in `src/app/api/profile/route.ts` claiming `subscriptionPlan` is locked is wrong; `role` is the only locked field.
- Profile edits go through `auth.api.updateUser` (`/api/profile`, `/api/vendor/profile`), never direct writes to the user document.
- `GET /api/dashboard/stats` is unauthenticated and returns global booking counts — a known gap, not a pattern to follow.
- Collection-name trap: `admin/users`, `admin/stats`, `admin/transactions` query `users`, while `getVendorPlan` queries `user` and falls back to `users`. Better Auth's adapter defaults to `user` (singular), so confirm which collection actually holds the accounts before trusting a query on either name.

## Domain rules

- New vendor services are stored `approved: false, active: false, status: "pending"` and stay invisible until an admin sets the flags via `PATCH /api/admin/services`. Public queries filter on `approved && active`.
- Free-plan vendors may have at most 3 active (approved + active) services; premium is unlimited. Enforced at create time in `canVendorPublishService` via `getVendorPlan` (reads `users.subscriptionPlan`). The `/vendor/subscription` page copy says 5 — the code's 3 wins.
- Bookings: vendor moves `pending → accepted | rejected`; only `pending` bookings can be processed. A customer may delete only their own `pending` booking (cancellation deletes the document). A user cannot book the same service twice unless the prior booking was `rejected`, and cannot book their own service.
- `/dashboard/transactions` is a read-only view over `bookings` joined to `user` emails in JS; there is no payments model.

## Images

No file storage. Avatars are 512×512 JPEG data URLs (`src/lib/avatar.ts`) written to Better Auth's `user.image`; service images are JPEG data URLs (downscaled to 1600px in `src/lib/images.ts`) posted as repeated `images` FormData fields to `POST /api/vendor/services`.

Data URLs contain commas, so never `split(",")`. Use `normalizeImages` (`src/lib/services.ts`) or `firstImage` (`src/lib/format.ts`), which split on `,\s+` and prefer the `images` array.

## UI conventions

- Account/vendor/admin pages wrap content in `AccountShell` (`src/components/AccountShell.tsx`), which renders role-aware tabs (`navForRole`), the profile chip, and exports `LoadingState` / `EmptyState`.
- Nav lists live in `AccountShell.tsx` and `Header.tsx` — update both when adding an area.
- No theme tokens: brand colors are hard-coded — magenta `#D81B7E`/`#FA4796`, dark `#190C24`/`#120A18`, account surface `#FDFBFC`. Match existing components instead of introducing tokens.
- `@/*` maps to `src/*`. The root layout loads Manrope and wraps every page in `Header`/`Footer`; `/services` pages and dashboards add their own surfaces inside that.

## Framework notes

- Read `node_modules/next/dist/docs/` before using Next.js APIs — this is Next 16 with breaking changes vs. training data. `params`/`searchParams` are Promises. `middleware.ts` is replaced by `proxy.ts` (exported `proxy`); this repo has neither yet.
- Turbopack is the default. Tailwind v4 is wired through `turbopack.rules` in `next.config.ts` (the `@tailwindcss/turbopack` loader); there is no PostCSS config and no `tailwind.config.*`.
- `mongo-adapter` in `package.json` is unused and unrelated to `@better-auth/mongo-adapter`, which `src/lib/auth.ts` imports; the latter resolves only transitively through `better-auth` and is not declared in `package.json`. Declare it directly before relying on it.
