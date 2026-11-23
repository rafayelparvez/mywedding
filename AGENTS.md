<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# mywedding

Wedding planning marketplace: Next.js 16 App Router, React 19, Tailwind v4, better-auth, MongoDB. Public catalog + booking flow, customer/vendor/admin dashboards, and vendor service publishing are implemented. `README.md` is stock create-next-app boilerplate, and `CLIENT_AUDIT.md` predates the dashboards (it claims none exist) — trust this file, the config, and the code instead.

## Commands

- `npm run dev` — Turbopack dev server at http://localhost:3000
- `npm run build` — production build (`.next/`)
- `npm run start` — serves the production build
- `npm run lint` — bare `eslint` via flat config (`eslint.config.mjs`); `next lint` no longer exists
- `npx tsc --noEmit` — the only typecheck entrypoint; there is no `typecheck` script, no test runner, and no tests
- Before finishing route/server work: `npx tsc --noEmit && npm run lint && npm run build`

## Setup

- `.env` is gitignored. Required: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URI`. MongoDB must be reachable.
- `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are optional; Google sign-in is enabled only when both are set. Redirect URI: `http://localhost:3000/api/auth/callback/google`, handled by `src/app/api/auth/[...all]/route.ts`.
- Email/password minimum length is 6 in `src/lib/auth.ts`.

## Data layer

- The database name `mywedding` is hard-coded in every access layer; only the URI comes from `BETTER_AUTH_DB_URI`.
- `src/lib/auth.ts` owns Better Auth's collections (`users`, `sessions`, `accounts`) through `mongodbAdapter`. `src/lib/services.ts` and `src/lib/bookings.ts` are raw-driver repositories, each with its own module-scoped `MongoClient`. Reuse those helpers rather than opening new clients (the admin API routes still inline their own client — don't copy that).
- `services.id` as exposed by the API is the Mongo `_id` string; bookings use a `crypto.randomUUID()` stored in `id`. Read helpers map documents, so don't assume raw Mongo shapes in components.
- `initializeServices()` runs inside `GET /api/services` and seeds 8 demo services only when the `services` collection is empty (a side effect in a GET). `initializeBookings()` exists but is never called.
- Service and booking lookups often go through list helpers (`getServices`, `getVendorBookings`) rather than direct `_id` queries; the detail route reuses the list and only returns approved + active services.
- Route handlers consistently return `new Response(JSON.stringify(...), { status, headers: { "Content-Type": "application/json" } })`; follow that instead of `NextResponse.json`.

## Auth and roles

- All account pages are client components using `useSession()` and redirecting unauthenticated visitors in a `useEffect`. The actual authorization boundary is the API route: call `auth.api.getSession({ headers: await headers() })` and check `session.user.role`. Do not treat page guards as security.
- Roles come from `src/lib/roles.ts`: `user`, `vendor`, `admin`. Areas: admin `/dashboard` + `/dashboard/{users,services,transactions}`; vendor `/vendor/*`; user `/dashboard`, `/my-bookings`, `/profile/settings`. Nav lists live in `src/components/AccountShell.tsx` and `Header.tsx` — update both.
- Registration may create only `user`/`vendor` via `requestedRole`. `role` is `input: false`, so `/update-user` cannot escalate it; admins must be promoted by editing the `users` document in MongoDB.
- Gotcha: `subscriptionPlan` is `input: true` in `auth.ts`, so `/update-user` can change it. The comment in `src/app/api/profile/route.ts` claiming both fields are locked is wrong; `role` is the only locked one.
- Profile edits go through `auth.api.updateUser` (`/api/profile`, `/api/vendor/profile`), never direct writes to the user document.
- Caveat: `GET /api/dashboard/stats` is currently unauthenticated and returns global booking counts; don't use it as a pattern for new endpoints.

## Domain rules

- New vendor services are stored `approved: false, active: false` and stay invisible until an admin sets both via `PATCH /api/admin/services`. Public queries filter on both flags.
- Free-plan vendors may have at most 3 active (approved + active) services; premium is unlimited. The plan is read from the vendor's `users.subscriptionPlan` (`getVendorPlan`), so this is enforced at create time even though `/vendor/subscription` copy says 5.
- Bookings: vendor moves `pending → accepted | rejected`; a customer can delete only their own `pending` booking (cancellation deletes the document). A user cannot book the same service twice unless the previous booking was rejected, and cannot book their own service.
- `/dashboard/transactions` is a read-only view over `bookings` joined to user emails; there is no payments model.

## Images

- No file storage: avatars are 512×512 JPEG data URLs (`src/lib/avatar.ts`) stored in Better Auth's `user.image`; service images are data URLs posted as repeated `images` fields in `FormData` to `POST /api/vendor/services`.
- Data URLs contain commas, so never `split(",")` on the legacy `image` string. Use `normalizeImages` (`src/lib/services.ts`) or `firstImage` (`src/lib/format.ts`), which split on `,\s+` and prefer the `images` array.

## Framework and styling

- Read `node_modules/next/dist/docs/` before using Next.js APIs. `params`/`searchParams` are Promises; `middleware.ts` is replaced by `proxy.ts` (exported function `proxy`) — this repo has neither yet.
- Turbopack is the default. Tailwind v4 is wired through `turbopack.rules` in `next.config.ts`, with no PostCSS config and no `tailwind.config.*`.
- Never edit the auto-generated `<!-- BEGIN:nextjs-* -->` block at the top of this file; `next dev` rewrites it.
- No theme tokens: brand colors are hard-coded (`#D81B7E`/`#FA4796` magenta, `#190C24`/`#120A18` dark, `#FDFBFC` account surfaces). Match existing components instead of introducing tokens.
- Account/vendor/admin pages wrap content in `AccountShell` (role-aware tabs) using its `LoadingState`/`EmptyState` components. `@/*` maps to `src/*`; the root layout loads Manrope and adds `Header`/`Footer` to every page.

## Dependencies

- `mongo-adapter` in `package.json` is unused and unrelated to `@better-auth/mongo-adapter`, which `src/lib/auth.ts` imports. The latter resolves only transitively through `better-auth` (present in the lockfile, not declared in `package.json`) — declare it directly before relying on it.
