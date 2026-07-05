# TasteMatch AI — Client (Vite React)

Frontend detail. Root `CLAUDE.md` holds stack, design law, build order.

## Design System

Palette (3–5 colors only, WCAG AA on dark):
- `ink` `#0B0B0D` — page base (near-black)
- `ink-soft` `#151517` — cards/surfaces
- `cream` `#F4EFE6` — primary text (warm off-white)
- `saffron` `#D4A24E` — accent: CTAs, highlights, price tags
- `sage` `#7A8471` — muted secondary: success states, diet badges

Typography (self-hosted via @fontsource — never Inter/Roboto):
- **Fraunces** — display serif. Headlines oversized: hero `clamp(2.5rem, 6vw, 5rem)`, section titles `2–3rem`. Tight leading, generous letter-spacing on small caps labels.
- **Manrope** — body/UI sans, 16px base, 1.6 line-height.

Layout & motion:
- Generous whitespace — sections breathe (`py-24`+ desktop, `py-16` mobile). Clear primary → secondary → tertiary per page.
- Hero: content vertically centered (`flex items-center`), hero image `fetchpriority="high"`.
- Motion whispers: Framer Motion `LazyMotion` + `domAnimation`, transform/opacity ONLY, respect `prefers-reduced-motion`. No scroll-triggered fade-up spam.
- Mobile layouts designed separately, not shrunk desktop.
- Imagery: AI-generated dish set, one art direction (dark moody background, consistent lighting/plating). Upload to Cloudinary.

## Structure

```
src/
├── api/         axios instance + query/mutation hooks per resource
├── components/  ui/ (buttons, cards, skeletons), layout/, feature folders
├── pages/       route components (ALL lazy-loaded)
├── features/    ai-assistant/, cart/, checkout/, reservations/, loyalty/
├── hooks/
├── context/     AuthProvider, CartProvider (localStorage-persisted)
├── lib/         firebase.js, utils, cloudinary URL helper
└── router.jsx
```

## Pages

Public:
- `/` Home — hero, signature dishes, "What are you in the mood for?" CTA → AI assistant, chef's picks, review highlights, hours/location. Returning logged-in customer: personalized block ("Last time you ordered X — today try Y") from `/ai/home-recommendation`.
- `/menu` — category tabs, filter sidebar (diet, spice, price, exclude-allergens), smart search bar (natural language → `/ai/search`, debounced 600ms, Enter-to-submit), DishCard grid.
- `/menu/:slug` — gallery, ingredients, allergen badges, spice/calorie chips, customizations, reviews + AI summary card, upsell strip ("Pairs well with…"), add to cart.
- `/assistant` — AI Food Assistant wizard (also modal from Home/Menu): 6 card-steps (craving → spice → budget → meal type → health goals → allergies), progress bar, animated step transitions, results = 3 recommendation cards (photo, reason, price, add-to-cart) + combined total + "Add all". Preferences in localStorage; allergies synced to profile if logged in.
- `/reserve` — date/time/guests/special-requests with available-slot logic from settings.
- `/login`, `/register` — Firebase email/pass + Google. Referral code field on register.

Customer (🔒 guard):
- `/checkout` — cart review, fulfillment (delivery address / pickup time / link reservation), coupon field, loyalty redemption toggle, Stripe Payment Element (`clientSecret` from `POST /orders`), confirmation with orderNumber.
- `/account` — profile + saved allergies, orders with live status, reservations, loyalty balance/history/redeem, referral link, review-writing for completed orders.

Admin (👑 guard, own layout `/admin`):
- `/admin` — summary cards (today's orders, revenue, AOV, returning %), top/least sellers, peak-hours chart (recharts, lazy chunk).
- `/admin/menu` — table + drawer CRUD, direct-to-Cloudinary upload, availability toggle, flags.
- `/admin/orders` — status board, one-click advance. `/admin/reservations` — confirm/decline. `/admin/reviews` — hide/show. `/admin/coupons` — CRUD.
- `/admin/ai` — master toggle, free-text rules editor, highlight toggles, cache-clear.

Cart: CartProvider + localStorage, drawer UI, qty/customization editing, merged on login.

## Auth (client side)

Firebase sign-in → on auth state change POST Firebase ID token to `/api/auth/jwt` (sets httpOnly cookie). Axios: `withCredentials: true`; response interceptor on 401/403 → Firebase signOut, clear sensitive state, redirect `/login`.

## Performance Rules

1. Route-level code splitting everywhere; admin + recharts + Stripe JS separate chunks. Stripe.js loads ONLY on /checkout.
2. Cloudinary transforms: `f_auto,q_auto` + explicit width — `w_400` cards, `w_800` detail, `w_1600` hero. `loading="lazy"` below fold, explicit width/height (no CLS).
3. TanStack Query staleTime: menu/categories 5min, settings 10min, reviews 2min, orders/mine 30s, analytics 60s. Prefetch /menu data on Home mount. Optimistic updates for admin toggles.
4. Skeleton loaders for every async view. No spinner-only pages, no layout shift.
5. SEO: react-helmet-async per route, OpenGraph on dish pages, JSON-LD `Restaurant` + `Menu` on Home/Menu.
6. A11y: keyboard-navigable wizard cards, focus traps in modals/drawers, alt text from dish names, WCAG AA.
7. Error handling: error boundary + friendly fallback, toast system (sonner).

## Env (`client/.env` — VITE_ only, never secrets)

`VITE_API_URL, VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID, VITE_STRIPE_PUBLISHABLE_KEY, VITE_CLOUDINARY_CLOUD_NAME`
