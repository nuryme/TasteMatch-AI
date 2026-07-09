# TasteMatch AI

**TasteMatch AI** is a full-stack, AI-powered website + growth platform built for a single restaurant. The demo brand is **Saffron House** — a modern halal-friendly fusion restaurant — but the codebase is intentionally brand-agnostic: reskin the seed data, copy, and Cloudinary images and it's ready for a different restaurant with no structural changes.

It's a portfolio-grade build: production patterns, real payment processing (Stripe test mode), a real AI layer (Gemini) with caching/rate-limiting/fallbacks, and role-based dashboards for front-of-house staff and the owner — all running on free-tier infrastructure.

**Live demo:**
- Client: https://taste-match-ai-m1uf.vercel.app
- API: https://taste-match-ai-neon.vercel.app

---

## Table of Contents

- [What This Project Does](#what-this-project-does)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [How It Works](#how-it-works)
  - [Architecture](#architecture)
  - [Auth Flow](#auth-flow)
  - [AI Layer](#ai-layer)
  - [Order & Payment Flow](#order--payment-flow)
- [Repo Structure](#repo-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Setup](#setup)
  - [Environment Variables](#environment-variables)
  - [Seeding the Database](#seeding-the-database)
- [Deployment](#deployment)
- [API Reference](#api-reference)
- [Design System](#design-system)
- [Build Status](#build-status)
- [License](#license)

---

## What This Project Does

TasteMatch AI is a complete restaurant website with three sides, all served from the same app and split by role:

**For customers** — browse the menu, get AI-generated dish recommendations from a card-based preference wizard, search the menu in plain English, add items to a cart, check out with delivery/pickup/dine-in options via Stripe, reserve a table, leave reviews (with AI-generated summaries per dish), and earn loyalty points on every order.

**For front-of-house staff** — a lightweight operations dashboard limited to what a shift worker actually needs day-to-day: today's orders board (advance status as food is prepared/served) and the reservations board (confirm/decline bookings). No access to the menu, coupons, AI settings, or other customers' accounts.

**For the restaurant owner** — everything staff has, plus a full admin dashboard to manage the menu (with direct-to-Cloudinary image upload), moderate reviews, configure coupons, tune the AI's behavior with free-text rules, promote/demote customers to staff, and see analytics (revenue, top sellers, peak hours) via MongoDB aggregation pipelines.

All three roles share one `/dashboard` route — the sidebar links shown are simply filtered by the logged-in user's role.

## Key Features

### Customer-facing
- 🍽️ **Menu browsing** — category filters, diet tags, allergen exclusion, spice level, price range, server-side filtering
- 🤖 **AI Food Assistant** — a 6-step card wizard (craving → spice → budget → meal type → health goals → allergies) that returns 3 personalized dish recommendations with reasons
- 🔎 **Natural-language search** — "something spicy and under $15" resolves to matching dishes via Gemini
- 🛒 **Cart + Checkout** — Stripe Payment Element, delivery/pickup/dine-in fulfillment, coupon codes, loyalty point redemption
- 📅 **Table reservations** — date/time/guest-count booking with slot logic
- ⭐ **Reviews** — verified-purchase only, with AI-generated "loves" + "complaint" summaries per dish
- 🎁 **Loyalty program** — earn points per dollar spent, redeem for coupons, birthday and referral bonuses
- 🏠 **Personalized homepage** — returning customers see "Last time you ordered X — today try Y"

### Staff-facing (Staff Dashboard)
- 📦 **Today's Orders board** — live order queue with one-click status advancement (`pending_payment → paid → preparing → ready → out_for_delivery/completed`)
- 📅 **Reservations board** — confirm or decline incoming bookings
- 🔒 Scoped access only — staff accounts can't touch the menu, coupons, AI settings, reviews, or other users; promoted/demoted by the owner from Manage Users

### Owner-facing (Admin Dashboard)
- Everything in the Staff Dashboard, plus:
- 📋 Menu CRUD with signed direct-to-Cloudinary upload
- 💬 Review moderation (hide/show)
- 🏷️ Coupon management
- 📊 Analytics dashboard — revenue, order volume, top/least sellers, peak hours (charted with Recharts)
- ⚙️ AI Settings — master on/off toggle, free-text prompt rules editor, highlight toggles, cache clearing
- 👥 **Manage Users** — promote a customer to staff (or back), view every account and join date. The owner role itself is env-pinned (`ADMIN_EMAIL`) and can't be reassigned from the UI

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| **Frontend** | React 18 + Vite, Tailwind v4, React Router v6, TanStack Query v5, Framer Motion | Fast dev loop, route-level code splitting, cached server state, restrained motion |
| **Backend** | Express (wrapped as a Vercel serverless function), Mongoose → MongoDB Atlas (M0 free tier) | Familiar REST patterns, serverless-safe cached DB connection |
| **Auth** | Firebase Auth (email/password + Google) → backend-issued JWT in an httpOnly cookie | Firebase handles identity; the server owns session trust |
| **AI** | Google Gemini `gemini-2.5-flash` via `@google/genai`, server-side only | Cheap/fast model behind a cache + rate limiter + rule-based fallback so a free-tier quota never breaks the UI |
| **Payments** | Stripe Payment Intents + webhook (test mode) | Real payment flow without moving real money |
| **Images** | Cloudinary (`f_auto,q_auto` + explicit width on every image) | Free-tier image CDN with automatic format/quality optimization |
| **Hosting** | Vercel ×2 (client project + server project, deployed from the same GitHub repo with different root directories) | Zero-cost hosting, independent deploy/scale for frontend vs API |

## How It Works

### Architecture

This is a **single GitHub repository deployed as two independent Vercel projects**:

```
                     ┌─────────────────────────┐
  Browser  ────────► │  Vercel Project: client   │  (root dir: client/)
                     │  Vite React SPA           │
                     └───────────┬───────────────┘
                                 │ REST calls (axios, withCredentials)
                                 ▼
                     ┌─────────────────────────┐
                     │  Vercel Project: server   │  (root dir: server/)
                     │  Express app as a         │
                     │  serverless function      │
                     │  (api/index.js)           │
                     └───────────┬───────────────┘
                                 │
                 ┌───────────────┼───────────────┬─────────────────┐
                 ▼               ▼               ▼                 ▼
          MongoDB Atlas    Firebase Admin    Stripe API      Gemini API
          (Mongoose)       (verify ID token) (payments)      (AI features)
```

Both Vercel projects point at the **same repo** but with a different "Root Directory" setting (`client` and `server` respectively), so each gets its own build, its own env vars, and its own deploy URL.

The server's `vercel.json` rewrites every request to `api/index.js`, which just exports the Express app — Express handles all routing (`/api/menu`, `/api/orders`, etc.) internally.

### Auth Flow

1. User signs in with Firebase (email/password or Google) on the client.
2. Client POSTs the Firebase ID token to `POST /api/auth/jwt`.
3. Server verifies the token via Firebase Admin, upserts the user in MongoDB (default role `customer`), signs its own JWT, and sets it as an `httpOnly`, `secure` cookie. On every sign-in, the server also checks the user's email against `ADMIN_EMAIL` — the single owner account is always promoted (or demoted, if the env var ever changes) automatically, so `admin` is never assignable through the UI.
4. Every protected route reads that cookie (`verifyToken` middleware), with `verifyStaff` (staff or admin) or `verifyAdmin` (owner only) layered on top depending on the route.
5. The cookie is re-minted on every page load via Firebase's `onAuthStateChanged`, so its 5-hour expiry is just an idle ceiling, not a hard logout timer.

Three roles: `customer`, `staff`, and `admin`. The owner (`admin`) can promote any customer to `staff` (and back) from the Manage Users screen — staff gets operational access (orders + reservations boards) without the ability to touch the menu, coupons, AI rules, or other accounts. Role checks live entirely in middleware/route guards so a future multi-tenant version wouldn't need a rewrite.

### AI Layer

All AI logic lives server-side in `server/src/services/gemini.service.js` — the client never talks to Gemini directly. Because the free tier has a real quota, every AI feature goes through the same protection pipeline, in order:

1. **Cache first** — response is cached by `sha256(feature + normalized input + menuVersion)` in MongoDB with a TTL (24h for recommendations/search, 7d for upsells, until 5 new reviews for summaries).
2. **Rate limit** — 10 requests/minute/IP on all `/api/ai/*` routes.
3. **Rule-based fallback** — if Gemini errors or the quota is hit, the same feature is served by plain MongoDB queries/filtering instead (diet tags, allergen exclusion, price, spice level, text search). The response always carries a `source: 'ai' | 'rules'` flag — the UI never shows an error, it just quietly degrades.
4. **Compact prompts** — the menu context sent to Gemini is minified JSON (id, name, price, tags, ≤90-char description) to keep prompts small and cheap.

**Allergy safety is never trusted to the model.** Every AI-generated recommendation, search result, and upsell is hard-filtered in plain JavaScript against the user's declared allergies before it's returned — regardless of what Gemini said.

### Order & Payment Flow

1. Client sends cart contents to `POST /api/orders`.
2. **Prices are recomputed entirely server-side from the database** — the client's totals are never trusted.
3. Server validates any coupon and loyalty redemption, creates an order (`pending_payment`), creates a Stripe PaymentIntent, and returns its `clientSecret`.
4. Client completes payment with Stripe's Payment Element.
5. Stripe calls `POST /api/payments/webhook` (raw body, signature-verified) on `payment_intent.succeeded` — the server then marks the order `paid`, increments item sales stats, awards loyalty points, marks any coupon used, and handles first-order referral bonuses.

## Repo Structure

```
TasteMatch AI/
├── client/                 Vite React app (deployed as its own Vercel project)
│   ├── src/
│   │   ├── api/            axios instance + TanStack Query hooks per resource
│   │   ├── components/     ui/ (buttons, cards, skeletons), layout/, feature folders
│   │   ├── pages/          route components (all lazy-loaded)
│   │   │   ├── dashboard/  shared shell + role-filtered nav (customer/staff/admin), customer-only screens
│   │   │   └── admin/      orders/reservations boards (staff+admin), menu/coupons/reviews/AI (admin only)
│   │   ├── features/       ai-assistant/, cart/, checkout/, reservations/, loyalty/
│   │   ├── context/        AuthProvider, CartProvider (localStorage-persisted)
│   │   ├── lib/             firebase.js, Cloudinary URL helper, utils
│   │   └── router.jsx
│   ├── vercel.json         SPA rewrite (all routes → index.html)
│   └── CLAUDE.md           frontend-specific build notes (design tokens, page map)
│
├── server/                 Express API (deployed as its own Vercel project)
│   ├── api/index.js        Vercel serverless entry point (exports the Express app)
│   ├── src/
│   │   ├── app.js          Express app: cors, helmet, cookie-parser, error handler
│   │   ├── config/         db.js (cached Mongoose connection), firebase.js, stripe.js, gemini.js, cloudinary.js
│   │   ├── middleware/     verifyToken, verifyAdmin, errorHandler, rateLimit
│   │   ├── models/         Mongoose schemas
│   │   ├── routes/         auth, menu, categories, orders, payments, reservations, reviews, coupons, loyalty, ai, analytics, settings
│   │   └── services/       gemini.service.js (all AI logic + cache), analytics.service.js
│   ├── scripts/seed.js     demo data seed (admin user, categories, ~40 menu items, coupons, reviews, settings)
│   ├── vercel.json         rewrites all requests to api/index.js
│   └── CLAUDE.md           backend-specific build notes (collections, routes, AI contracts)
│
└── README.md                you are here
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (free M0 tier is enough) with network access allowing your IP (or `0.0.0.0/0` for simplicity in dev)
- A [Firebase](https://firebase.google.com/) project with Email/Password and Google sign-in enabled
- A [Stripe](https://stripe.com/) account (test mode)
- A [Cloudinary](https://cloudinary.com/) account (free tier)
- A [Google AI Studio](https://aistudio.google.com/) API key for Gemini

### Setup

```bash
git clone <this-repo-url>
cd "TasteMatch AI"

# install server deps
cd server
npm install

# install client deps
cd ../client
npm install
```

Create `.env` files (see [Environment Variables](#environment-variables) below) in both `server/` and `client/`, using `.env.example` in each as a template.

Run both apps in separate terminals:

```bash
# terminal 1 — API on http://localhost:5000
cd server
npm run dev

# terminal 2 — client on http://localhost:5173
cd client
npm run dev
```

### Environment Variables

**`server/.env`**

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign the session cookie |
| `FIREBASE_PROJECT_ID` | Used to verify Firebase ID tokens (no service account key needed) |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode) |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for the Stripe webhook endpoint |
| `GEMINI_API_KEY` | Google AI Studio key for Gemini |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary signed-upload credentials |
| `CLIENT_URL` | The deployed client origin — used to lock down CORS |

**`client/.env`** (all must be prefixed `VITE_` — never put real secrets here, this bundle is public)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the API, **including the `/api` suffix** (e.g. `https://your-api.vercel.app/api`) |
| `VITE_FIREBASE_API_KEY` / `VITE_FIREBASE_AUTH_DOMAIN` / `VITE_FIREBASE_PROJECT_ID` / `VITE_FIREBASE_STORAGE_BUCKET` / `VITE_FIREBASE_MESSAGING_SENDER_ID` / `VITE_FIREBASE_APP_ID` | Firebase client SDK config |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (test mode) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Used to build Cloudinary image URLs client-side |

### Seeding the Database

Once `server/.env` is set up, populate demo data (admin user, categories, ~40 menu items with full nutrition/allergen data, coupons, reviews, settings):

```bash
cd server
npm run seed
```

The seed script promotes whatever email is set in `ADMIN_EMAIL` to the `admin` role.

## Deployment

The project deploys as **two separate Vercel projects from the same GitHub repo**:

1. **Server project** — Root Directory set to `server`. Add all server env vars (above) in Vercel's Project Settings, scoped to Production (and Preview if you want preview deploys to work).
2. **Client project** — Root Directory set to `client`. Add all client env vars, with `VITE_API_URL` pointing at the server project's deployed URL **plus `/api`**.
3. **Stripe webhook** — In the Stripe Dashboard → Developers → Webhooks, add an endpoint at `https://<your-server-domain>/api/payments/webhook`, subscribe it to `payment_intent.succeeded`, and copy the signing secret into `STRIPE_WEBHOOK_SECRET` on the server project.
4. **Firebase** — add both the production client domain and any preview domains to Firebase Auth's authorized domains list.
5. **MongoDB Atlas** — since Vercel serverless functions don't have a fixed IP, allow `0.0.0.0/0` under Network Access (or use Atlas's Vercel integration for scoped access).

> Env var changes in Vercel only apply to *new* deployments — after adding or changing a variable, trigger a redeploy.

## API Reference

Base path: `/api`. 🔒 = requires auth cookie, 🧑‍🍳 = requires `staff` or `admin` role, 👑 = requires `admin` role only.

| Resource | Endpoints |
|---|---|
| **Auth** | `POST /auth/jwt` · `POST /auth/logout` · `GET /auth/me` 🔒 · `PATCH /auth/me` 🔒 · `GET /auth/users` 👑 · `PATCH /auth/users/:id/role` 👑 (promote/demote `customer` ⇄ `staff`; the owner's own role can't be changed) |
| **Menu** | `GET /menu` (filters: category, dietTags, maxPrice, spiceMax, mealType, excludeAllergens, search, sort) · `GET /menu/:slug` · `GET /categories` · `POST/PATCH/DELETE /menu` 👑 · `POST/PATCH /categories` 👑 · `POST /menu/upload-signature` 👑 |
| **AI** (rate-limited) | `POST /ai/recommend` · `POST /ai/search` · `GET /ai/upsell/:menuItemId` · `GET /ai/review-summary?itemId=` · `GET /ai/home-recommendation` 🔒 |
| **Orders / Payments** | `POST /orders` 🔒 · `POST /payments/webhook` · `GET /orders/mine` 🔒 · `GET /orders/:id` 🔒 · `GET /orders` 🧑‍🍳 · `PATCH /orders/:id/status` 🧑‍🍳 |
| **Reservations** | `POST /reservations` · `GET /reservations/mine` 🔒 · `GET /reservations` 🧑‍🍳 · `PATCH /reservations/:id/status` 🧑‍🍳 |
| **Reviews** | `POST /reviews` 🔒 · `GET /reviews?itemId=` · `PATCH /reviews/:id/approve` 👑 |
| **Coupons / Loyalty** | `POST /coupons/validate` 🔒 · CRUD `/coupons` 👑 · `GET /loyalty/mine` 🔒 · `POST /loyalty/redeem` 🔒 |
| **Analytics** 👑 | `GET /analytics/summary?range=` · `GET /analytics/top-items?range=` · `GET /analytics/peak-hours?range=` |
| **Settings** | `GET /settings/public` · `GET /settings` 👑 · `PATCH /settings` 👑 |

Full field-level schema for every collection and route is documented in [`server/CLAUDE.md`](server/CLAUDE.md).

## Design System

Dark-luxury, editorial visual direction — near-black base, warm off-white text, saffron/gold accent, restrained to 5 colors total (WCAG AA on dark):

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0B0B0D` | page background |
| `ink-soft` | `#151517` | cards/surfaces |
| `cream` | `#F4EFE6` | primary text |
| `saffron` | `#D4A24E` | accent — CTAs, highlights, price tags |
| `sage` | `#7A8471` | muted secondary — success states, diet badges |

Typography pairs a high-contrast display serif with **Manrope** for body/UI text — never a default system font. Hero sections are always vertically centered, never top/bottom-anchored. Full detail in [`client/CLAUDE.md`](client/CLAUDE.md).

## Build Status

This project shipped in 13 sequential steps — scaffold → auth → menu → public site → cart/checkout/orders → AI layer → reservations → reviews → loyalty/coupons → analytics → settings dashboard → hardening → deploy. All 13 are complete; see [`CLAUDE.md`](CLAUDE.md) for the full checklist.

## License

This is a portfolio/demo project. All restaurant branding ("Saffron House"), copy, and imagery are fictional, AI-generated placeholders intended for demonstration purposes.
