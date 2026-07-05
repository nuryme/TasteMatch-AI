# TasteMatch AI

> Single-restaurant AI-powered restaurant platform website. Demo brand: **Saffron House**. Portfolio build, production quality, all free tiers, Stripe test mode.
> Frontend detail → `client/CLAUDE.md` · Backend detail → `server/CLAUDE.md`.

## Product Summary

TasteMatch AI is a full restaurant website + growth platform for ONE restaurant (demo brand: "Saffron House" — modern halal-friendly fusion, easily reskinned for clients).

Customer side: browse menu, AI food assistant (card-based preference wizard → dish recommendations), smart natural-language search, cart + Stripe checkout (delivery / pickup / dine-in reservation), table reservations, reviews with AI summaries, loyalty points, personalized homepage for returning customers.

Owner side (admin dashboard): menu CRUD, AI controls, orders management, reservations management, coupons, analytics, review moderation.

Roles: customer, admin (owner = admin in single-restaurant build). Keep role checks in middleware so multi-tenant can be added later without rewrites.

## Locked Decisions

- **Single-restaurant** v1. Reselling = redeploy with new seed/branding/env. No `restaurantId` anywhere.
- **Plain JavaScript** (.jsx/.js). No TypeScript. Zod validates every server write route. "Typecheck" = lint.
- Full 13-step scope ships in v1 — no cuts.
- Roles: `customer`, `admin`. Role checks live in middleware only.

## Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite + Tailwind v4, React Router v6, TanStack Query v5, Framer Motion |
| Backend | Express as Vercel serverless (`api/index.js` wraps app), Mongoose → MongoDB Atlas M0 |
| Auth | Firebase Auth (email/pass + Google) → backend JWT httpOnly cookie |
| AI | Gemini `gemini-2.5-flash`, server-side only, cached + rate-limited + rule-based fallback |
| Payments | Stripe Payment Intents + webhook (test mode) |
| Images | Cloudinary (always `f_auto,q_auto,w_`) · Deploy: Vercel ×2 |

## Repo Map

```
client/   Vite React app  → see client/CLAUDE.md
server/   Express API     → see server/CLAUDE.md
```

## Design Direction (non-negotiable)

**Dark-luxury palette, editorial treatment.** Near-black base, warm off-white text, saffron/gold accent — 3–5 colors total, WCAG AA. Fraunces display serif + Manrope body sans (never Inter/Roboto). Oversized headlines, generous whitespace, AI-generated photography-led. Full tokens in `client/CLAUDE.md`.

**The $10K Checklist — every page must pass all 8:**
1. **Point of view, not a template** — commit to the dark-luxury/editorial direction without flinching.
2. **Typography that does work** — paired display + body face; scale and weight carry hierarchy.
3. **Restrained color system** — 3–5 colors, used consistently. No rainbow.
4. **Hierarchy that breathes** — whitespace/scale/contrast give clear primary → secondary → tertiary.
5. **Imagery with intent** — AI-generated set with one consistent art direction; no obvious stock.
6. **Motion that whispers** — hand-crafted micro-interactions; no AOS-fade-up slop.
7. **Mobile designed, not shrunk** — phone layouts are decided, not compressed desktop.
8. **Invisible expensive stuff** — sub-2s load, WCAG AA, keyboard nav, semantic HTML, real meta tags.

Hero sections: content **vertically centered** (`display:flex; align-items:center`) — never top/bottom-anchored.

## Universal Rules

- Security: no secrets in client env; server-side price computation (never trust client totals); Stripe webhook signature on raw body; httpOnly cookies; helmet + CORS locked to client origin; rate-limit `/ai` and `/auth`; **allergy exclusion is hard-filtered in JS on every AI result — never trust the model**.
- Never commit `.env` or secrets.
- Performance targets: Lighthouse ≥90 all categories on `/` and `/menu`; initial JS < 200KB gzip.
- Definition of done per step: works end-to-end in browser, no console errors, loading/error/empty states present, mobile checked.

## Build Order (complete each fully, verify, then move on)

- [x] 1. Scaffold — monorepo, Vite client, Express server, Vercel configs, cached Mongo connection, ALL Mongoose models
- [x] 2. Auth — Firebase → JWT cookie flow, guards, login/register
- [x] 3. Menu core — categories + menu CRUD, Cloudinary signed upload, seed script, filtered GET /menu
- [x] 4. Public site — layout, Home, Menu + filters, Dish detail (skeletons + image rules from day one)
- [x] 5. Cart + Checkout + Orders — Stripe Payment Element, webhook, status flow, admin orders board
- [ ] 6. AI layer — gemini.service + cache + limiter + fallbacks; wizard, search, upsell, summaries, personalized home
- [ ] 7. Reservations — form, slots, admin queue, dine-in link
- [ ] 8. Reviews — verified-purchase, AI summary, moderation
- [ ] 9. Loyalty & coupons — earn on webhook, redeem, birthday + referral, checkout validation
- [ ] 10. Analytics — aggregation endpoints + dashboard charts
- [ ] 11. Settings/AI dashboard — toggles, rules editor, cache clear
- [ ] 12. Hardening — zod sweep, security audit, SEO/JSON-LD, a11y, Lighthouse, bundle analysis
- [ ] 13. Deploy — Vercel ×2, env vars, Stripe webhook URL, Atlas access
