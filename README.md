# SaaS Commerce — Multi-Tenant E-Commerce Platform

Multi-tenant e-commerce SaaS built with Next.js 15 App Router.

## Stack

- **Frontend**: Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn-style UI · Framer Motion
- **Backend**: Next.js API Routes + Server Actions
- **DB**: PostgreSQL · Prisma ORM
- **Auth**: NextAuth.js v5 (Credentials + Google)
- **Payments**: ZarinPal (IRR) + Stripe (USD)
- **Storage**: Uploadthing
- **State**: Zustand (cart, persisted to localStorage, scoped per tenant)
- **Email**: Resend + React Email
- **i18n**: next-intl (fa-IR default, en, ar — RTL for fa/ar)
- **Theme**: next-themes (light/dark)

## Multi-Tenancy

Each merchant gets a subdomain: `<sub>.localhost:3000`. The middleware extracts the host, detects the subdomain, and rewrites the URL into the `/_sites/[subdomain]` route group. All tenant data is stored in a shared Postgres DB and scoped on every query by `storeId`.

## Setup

### 1. Start Postgres

```powershell
docker compose up -d
```

### 2. Install dependencies & set env

```powershell
npm install
Copy-Item .env.example .env   # if you don't already have a .env
```

Edit `.env` and fill in the keys you have. Placeholders will gracefully no-op (e.g. emails are skipped if `RESEND_API_KEY` is empty).

### 3. Migrate + seed

```powershell
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Run

```powershell
npm run dev
```

Open:

- Marketing site: http://localhost:3000
- Demo storefront: http://demo.localhost:3000
- Login: http://localhost:3000/login

### Seeded accounts

| Role     | Email                  | Password      |
|----------|------------------------|---------------|
| Admin    | admin@example.com      | admin123      |
| Merchant | merchant@example.com   | merchant123   |
| Customer | customer@example.com   | customer123   |

## Routes

- `/` — Marketing landing
- `/login`, `/register` — Auth pages
- `/dashboard` — Merchant dashboard (products, orders, analytics, store settings)
- `/admin` — Admin panel (users, stores, global stats)
- `<sub>.localhost:3000/` — Tenant storefront (SSR home, products, PDP, cart, checkout)

## API

- `/api/auth/[...nextauth]` · `/api/auth/register`
- `/api/products` (GET/POST/PUT/DELETE) · `/api/products/bulk` (CSV)
- `/api/orders` (GET/POST/PATCH)
- `/api/payment/zarinpal/create` · `/api/payment/zarinpal/verify`
- `/api/payment/stripe/create` · `/api/payment/stripe/webhook`
- `/api/uploadthing`
- `/api/invoice/[orderId]` — PDF invoice

## CSV Bulk Upload Format

Required columns: `name,price`. Optional: `slug,description,stock,category,images` (images: semicolon-separated URLs).

```csv
name,slug,price,stock,category,images,description
کفش اسپرت,sport-shoes,1200000,30,پوشاک,https://example.com/a.jpg;https://example.com/b.jpg,توضیحات
```

## Notes

- **Google OAuth, Uploadthing, Stripe, Resend, ZarinPal** all use placeholder env values by default; features dependent on them will fail until you supply real keys.
- **Stripe webhook in dev**: run `stripe listen --forward-to http://localhost:3000/api/payment/stripe/webhook` and copy the resulting `whsec_...` into `STRIPE_WEBHOOK_SECRET`.
- **ZarinPal sandbox** is enabled via `ZARINPAL_SANDBOX=true`. The default merchant_id is a zero-uuid (works for sandbox flow).
- **Subdomains in browsers**: `*.localhost` resolves natively in Chrome/Edge/Firefox to 127.0.0.1. No hosts file edits needed.
