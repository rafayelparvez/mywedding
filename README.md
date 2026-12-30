# MyWedding 💍

A wedding planning marketplace where couples discover and book wedding services, vendors manage their listings and subscriptions, and admins moderate the platform.

This repository is the **web frontend**. All business data is served by the companion API, [mywedding-server](https://github.com/rafayelparvez/mywedding-server).

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Pages](#pages)
- [Project structure](#project-structure)
- [Domain rules](#domain-rules)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

## Features

**Customers**
- Browse and search services, and view service details
- Send booking requests with an event date, location and message
- Track bookings and cancel pending ones
- Manage name and profile photo

**Vendors**
- Create, edit, publish, unpublish and delete service listings with photos
- Accept or reject booking requests
- Subscribe to a paid plan through Stripe Checkout and view billing history

**Admins**
- Approve, reject, activate, deactivate and delete services
- Search users, block or unblock them, and change roles
- Monitor transactions and recent bookings

**General**
- Email and password sign-in, with optional Google sign-in
- One role-aware dashboard shared by all roles
- Service categories: Venue, Photography, Catering, Florist, Attire, Officiant

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, Framer Motion, Lucide icons |
| Authentication | Better Auth (MongoDB adapter, JWT plugin) |
| Server state | TanStack Query |
| Forms and validation | React Hook Form, Zod |
| Notifications | Sonner |
| Database (auth only) | MongoDB |

## Architecture

```
Browser ──► Next.js (this repo)
             ├── /api/auth/*      Better Auth ──────────► MongoDB "mywedding"
             └── /api/backend/*   transport proxy ──► Express API ──► MongoDB / Stripe / ImgBB
```

1. The user signs in through Better Auth, which stores users and sessions in MongoDB.
2. `src/lib/api-client.ts` gets a short-lived JWT from `GET /api/auth/token`.
3. Requests go to the same-origin `/api/backend/*` route with `Authorization: Bearer <token>`.
4. The proxy forwards them to the Express API, which verifies the token and applies authorization.

The proxy holds no business logic. It returns a JSON `502` if the API is unreachable.

The JWT carries only `email`, `name`, `role` and the standard claims, and session cookie caching is off. Both keep headers small and avoid HTTP 431 errors.

## Getting started

### Prerequisites

- Node.js 20.19 or later, and npm
- MongoDB, local or Atlas
- [mywedding-server](https://github.com/rafayelparvez/mywedding-server) set up alongside this project

### Installation

```bash
git clone https://github.com/rafayelparvez/mywedding.git
cd mywedding
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:3000
```

Start MongoDB and the API server (port `8000` by default) before using data-backed pages. The build downloads the Manrope font from Google Fonts, so it needs internet access.

### Create an admin account

Admins cannot register through the UI. With the dev server running on port 3000, set your own credentials in `.env`:

```env
SEED_EMAIL=admin@example.com
SEED_PASSWORD=use-a-long-unique-password
```

```bash
npm run seed:admin
```

> ⚠️ Always set `SEED_PASSWORD`. The script has a built-in fallback password that is visible in this repository.
>
> If the email already belongs to an account, the script promotes that account to admin and leaves its password unchanged.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `BETTER_AUTH_SECRET` | Yes | Secret for Better Auth. Must be identical in the API server. Generate with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Yes | Public URL of this app, also the JWT issuer. Must match the API server. |
| `BETTER_AUTH_DB_URI` | Yes | MongoDB connection string. The database name is always `mywedding`. |
| `NEXT_PUBLIC_API_URL` | Yes | URL of the Express API (default `http://localhost:8000`). |
| `GOOGLE_CLIENT_ID` | No | Set both Google values to enable Google sign-in. |
| `GOOGLE_CLIENT_SECRET` | No | Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google` |
| `SEED_EMAIL`, `SEED_PASSWORD`, `SEED_NAME` | No | Used by `npm run seed:admin`. |

Stripe and ImgBB keys belong **only** in the API server. Never put secrets in `NEXT_PUBLIC_*` variables.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type-check |
| `npm run seed:admin` | Create or promote an admin account |

Before committing:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

There is no automated test suite yet.

## Pages

| Access | Routes |
|---|---|
| Public | `/`, `/services`, `/services/[id]`, `/vendors`, `/about`, `/careers`, `/contact`, `/faq`, `/help`, `/checklist`, `/press`, `/privacy`, `/terms` |
| Auth | `/login`, `/register` |
| Customer | `/dashboard`, `/my-bookings`, `/profile/settings` |
| Vendor | `/dashboard`, `/vendor/my-services`, `/vendor/add-service`, `/vendor/booking-requests`, `/vendor/subscription`, `/vendor/profile/settings` |
| Admin | `/dashboard`, `/dashboard/users`, `/dashboard/services`, `/dashboard/bookings`, `/dashboard/transactions` |

`/vendor/dashboard` redirects to `/dashboard`.

## Project structure

```
src/
├── app/            routes (App Router)
│   └── api/        Better Auth handler and backend proxy
├── components/     shared UI
│   ├── auth/       login and registration pieces
│   └── home/       landing page sections
├── lib/            auth, API client, formatting, roles, helpers
└── scripts/        seed-admin.mjs
public/images/      logos and backgrounds
```

## Domain rules

- **Visibility:** a service is public only when it is approved **and** `active`.
- **Service lifecycle:** vendor creates (`pending`) → admin approves → vendor publishes (`active`).
- **Free plan:** up to 3 active services. Paid plans are unlimited.
- **Bookings:** `pending`, `accepted`, `rejected` or `cancelled`. Customers can cancel only pending bookings.
- **Roles:** `user`, `vendor`, `admin`. Registration offers only `user` and `vendor`.
- **Security:** page redirects are for user experience only. The API enforces authorization on every request.

## Deployment

1. Deploy the API server first.
2. Set all required environment variables on your hosting platform.
3. Set `BETTER_AUTH_URL` to the production URL of this app, and use the same value in the API.
4. Set the API's `CLIENT_URL` to this app's URL.
5. If using Google sign-in, add the production redirect URI in Google Cloud.
6. Run `npm run build`, then `npm run start` (or let your platform do it).

## Known limitations

- **Admin bookings are read-only.** The API has no admin booking routes, so `/dashboard/bookings` shows only recent bookings.
- **Vendor booking details are limited.** Booking records do not include customer details, so the UI may show a generic name or ID.
- **Admin user list** loads the first 100 users and filters them in the browser.

## Troubleshooting

| Problem | What to check |
|---|---|
| `502` from `/api/backend/*` | The API server is not running, or `NEXT_PUBLIC_API_URL` is wrong |
| `401` from the API | `BETTER_AUTH_SECRET` or `BETTER_AUTH_URL` differ between the two apps |
| Checkout returns `503` | Stripe is not configured in the API |
| Image upload returns `503` | `IMGBB_API_KEY` is missing in the API |
| `seed:admin` fails | The dev server must be running on port 3000 and `BETTER_AUTH_DB_URI` must be in `.env` |