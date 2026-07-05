# TasteMatch AI — Server (Express on Vercel)

Backend detail. Root `CLAUDE.md` holds stack, universal rules, build order.

## Structure

```
api/index.js     Vercel serverless entry (exports Express app)
src/
├── app.js       express app, cors (credentials:true), cookie-parser, helmet, errorHandler
├── config/      db.js (CACHED Mongoose connection — module-level/global; never connect per request), stripe.js, gemini.js
├── middleware/  verifyToken.js, verifyAdmin.js, errorHandler.js, rateLimit.js
├── models/      Mongoose schemas (all defined up front)
├── routes/      auth, menu, categories, orders, payments, reservations, reviews, coupons, loyalty, ai, analytics, settings
├── services/    gemini.service.js (ALL AI logic + cache), analytics.service.js
└── utils/
```

## Auth Flow

1. Client signs in with Firebase, POSTs Firebase ID token to `POST /api/auth/jwt`.
2. Server verifies token (Firebase Admin), upserts user (default role `customer`), signs own JWT, sets `httpOnly` `secure` cookie `token` (`sameSite=strict` dev / `none` prod), 5h expiry — re-minted on every page load via client's `onAuthStateChanged`, so 5h is just the idle ceiling.
3. Protected routes: `verifyToken` (reads cookie) → `verifyAdmin` where needed.
4. `POST /auth/logout` clears cookie. Seed script promotes demo owner email to `admin`.

## Collections (Mongoose)

### users
`{ email (unique), name, photoURL, role: 'customer'|'admin', loyaltyPoints (default 0), birthday?, referralCode (unique short id), referredBy?, allergies: [String], lastOrderSummary?: { itemNames: [String], at: Date }, createdAt }`

### categories
`{ name, slug (unique), sortOrder, isActive }`

### menuItems
`{ name, slug (unique), description, categoryId (ref), price, images: [String] (Cloudinary), ingredients: [String], allergens: [enum: peanuts,dairy,eggs,seafood,gluten,soy], spiceLevel: 0-3, calories?, proteinGrams?, dietTags: [enum: vegetarian,vegan,halal,gluten-free,high-protein,low-calorie], mealTypes: [breakfast,lunch,dinner,snack,dessert,drinks], isAvailable, isSignature, isChefsPick, isSeasonal, customizations: [{ name, options: [{ label, priceDelta }] }], stats: { totalOrdered, avgRating, reviewCount }, createdAt }`
Indexes: `categoryId`, `dietTags`, text index on name+description+ingredients (fallback search).

### orders
`{ orderNumber (human-readable, e.g. SM-2417), userId, items: [{ menuItemId, name, unitPrice, qty, customizations: [{ name, option, priceDelta }] }], subtotal, discount: { couponCode?, amount }, loyaltyRedemption?: { points, amount }, deliveryFee, total, fulfillment: 'delivery'|'pickup'|'dine-in', address?, reservationId?, status: 'pending_payment'|'paid'|'preparing'|'ready'|'out_for_delivery'|'completed'|'cancelled', paymentIntentId, upsellShown: [String], upsellAccepted: [String], createdAt }`
Indexes: `userId`, `status`, `createdAt`.

### reservations
`{ userId?, name, phone, email, date, time, guests, specialRequests?, status: 'pending'|'confirmed'|'declined'|'seated'|'no-show', linkedOrderId?, createdAt }`

### reviews
`{ userId, menuItemId? (null = restaurant review), orderId (verified purchasers only), rating: 1-5, text, isApproved (default true), createdAt }`

### coupons
`{ code (unique, uppercase), type: 'percent'|'fixed', value, minOrder?, maxUses?, usedCount, expiresAt, isActive, source: 'admin'|'loyalty'|'birthday'|'referral' }`

### loyaltyTransactions
`{ userId, type: 'earn'|'redeem'|'birthday'|'referral', points (+/-), orderId?, note, createdAt }`
Rules: earn 1 pt/$1 on `paid` webhook. 100 pts = $5 coupon. Birthday: auto-issue $5 coupon on login check. Referral: both sides +50 pts on referee's first paid order.

### aiCache
`{ key (unique — sha256 of feature+input+menuVersion), feature: 'recommend'|'search'|'upsell'|'reviewSummary', response: Mixed, menuVersion, createdAt, expiresAt (TTL index) }`

### settings (single doc)
`{ aiEnabled, aiRules: String (owner free-text, injected into prompts), highlightPopular, highlightChefsPicks, highlightSeasonal, deliveryFee, minDeliveryOrder, openingHours, reservationSlots, menuVersion (increment on ANY menu write — invalidates aiCache) }`

## API Routes (base `/api` · 🔒 verifyToken · 👑 +verifyAdmin)

auth: `POST /auth/jwt` · `POST /auth/logout` · `GET /auth/me` 🔒

menu: `GET /menu` (params: category, dietTags, maxPrice, spiceMax, mealType, excludeAllergens, search, sort — server-side filtering) · `GET /menu/:slug` · `GET /categories` · `POST/PATCH/DELETE /menu` 👑 (delete = soft → isAvailable:false if referenced by orders) · `POST/PATCH /categories` 👑 · `POST /menu/upload-signature` 👑 (signed Cloudinary params; client uploads direct — server never proxies bytes). Every menu/category write increments `settings.menuVersion`.

ai (rate-limited 10/min/IP): `POST /ai/recommend` `{ craving, spiceLevel, budget, mealType, healthGoals[], allergies[] }` → `{ picks: [{ menuItemId, reason }], total }` · `POST /ai/search` `{ query }` → `{ matchIds, interpretation }` · `GET /ai/upsell/:menuItemId` · `GET /ai/review-summary?itemId=` · `GET /ai/home-recommendation` 🔒

orders/payments: `POST /orders` 🔒 — validate prices SERVER-SIDE from DB, validate coupon + loyalty, create order `pending_payment`, create PaymentIntent, return `clientSecret` · `POST /payments/webhook` (RAW body!) — on `payment_intent.succeeded`: order→`paid`, item stats++, award loyalty, mark coupon used, update lastOrderSummary · `GET /orders/mine` 🔒 · `GET /orders/:id` 🔒 (owner or admin) · `GET /orders` 👑 · `PATCH /orders/:id/status` 👑

reservations: `POST /reservations` (guest ok) · `GET /reservations/mine` 🔒 · `GET /reservations` 👑 · `PATCH /reservations/:id/status` 👑

reviews: `POST /reviews` 🔒 (only with `completed` order containing item) · `GET /reviews?itemId=` · `PATCH /reviews/:id/approve` 👑

coupons/loyalty: `POST /coupons/validate` 🔒 · CRUD `/coupons` 👑 · `GET /loyalty/mine` 🔒 · `POST /loyalty/redeem` 🔒 (100 pts → single-use $5 coupon)

analytics 👑 (MongoDB aggregation pipelines only, no extra writes): `GET /analytics/summary?range=today|7d|30d` · `GET /analytics/top-items?range=` · `GET /analytics/peak-hours?range=`

settings: `GET /settings/public` · `GET /settings` 👑 · `PATCH /settings` 👑

## AI Layer (Gemini free tier — quota is THE constraint)

`gemini-2.5-flash` via `@google/genai`. Always JSON: `responseMimeType: 'application/json'` + `responseSchema`. All logic in `services/gemini.service.js`. Client NEVER calls Gemini.

Quota protection, in order:
1. **Cache first.** Key = sha256(feature + normalized input + menuVersion). Check `aiCache` before every call. TTLs: recommend 24h, search 24h, upsell 7d, reviewSummary until 5 new reviews or 7d, home-rec 24h/user.
2. **Rate limit** `/ai/*` 10/min/IP (express-rate-limit, keyGenerator x-forwarded-for).
3. **Rule-based fallback** on error/429: recommend & search → Mongo filtering (dietTags, allergen exclusion, price, spice ≤, text index); upsell → top-3 sellers from other categories; reviewSummary → star average. Response carries `source: 'ai'|'rules'` — UI never shows an error.
4. **Compact menu context.** Prompt embeds minified JSON: id, name, category, price, spiceLevel, dietTags, allergens, calories, flags, ≤90-char description. Prompt < ~8k tokens.

Prompt contracts:
- **recommend**: system = restaurant menu expert + owner's `settings.aiRules` + "NEVER recommend items containing the customer's allergens" + prefer flagged items when enabled + stay in budget + exactly 3 picks. Schema `{ picks: [{ id, reason (≤120 chars, warm, specific) }] }`. Server re-verifies allergens + availability + budget AFTER the response.
- **search**: interpret natural language → matching ids + one-line interpretation. Intersect with `isAvailable`.
- **upsell**: one item + menu → 3 complements (side, drink, dessert) with one-line hook. Cached per item per menuVersion.
- **reviewSummary**: ≤50 latest review texts → `{ loves: [3 short phrases], complaint: 1 phrase or null }`.

**Allergy safety is code-enforced**: hard filter `allergens ∩ userAllergies = ∅` runs in JS on every recommend/search/upsell result, always.

## Server Rules

- `db.js`: cache Mongoose connection in module-level/`global` var for warm serverless invocations.
- Keep cold start lean — no top-level heavy imports outside used routes.
- helmet · CORS locked to CLIENT_URL with credentials · express-rate-limit on /ai and /auth · zod on every write route · consistent errorHandler `{ message }` JSON · Stripe webhook signature verify on raw body.

## Env (`server/.env`)

`MONGODB_URI, JWT_SECRET, FIREBASE_PROJECT_ID (+ service account JSON for token verify), STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, GEMINI_API_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLIENT_URL`

## Seed (`scripts/seed.js`)

1 admin user, 8 categories, ~40 menu items (realistic Bangladeshi-fusion + American, full nutrition/allergen/diet tags, Cloudinary images), 3 coupons, ~60 reviews, settings doc. Rich seed data makes the AI demo impressive — do not skimp.
