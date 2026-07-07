# Neighborhood Sourdough

A simple subscription ordering app for a local bread delivery business.

## How it works

1. A customer signs up on the home page with their name, address, delivery
   day (Tuesday or Thursday), and delivery frequency (weekly or every other
   week). Their account starts in **Pending** status.
2. They get a private status link (`/status/[token]`) to check their
   account — bookmark it, there are no customer logins/passwords.
3. The bakery owner reviews pending signups on `/admin/dashboard` (e.g. to
   confirm the address is on the delivery route) and **Approves** or
   **Rejects** them.
4. Once approved, the customer's status page shows a "Set up monthly
   payment" button, which starts a Stripe Checkout subscription.
5. When Stripe confirms the subscription, a webhook marks the account
   **Active** and deliveries begin on their chosen day.

Pricing: $8/loaf. Billed monthly at a flat rate based on plan — weekly
(4 loaves/month) or biweekly (2 loaves/month). See `lib/pricing.ts`.

## Stack

- Next.js 14 (App Router) + TypeScript
- Prisma + Postgres
- Stripe (Checkout + Billing + Webhooks)
- Plain CSS, no client framework beyond React

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — a Postgres connection string
   - `STRIPE_SECRET_KEY` — from your Stripe dashboard (use a test key while developing)
   - `SESSION_SECRET` — any long random string, e.g. `openssl rand -hex 32`
   - `ADMIN_PASSWORD` — the password you'll use to sign in at `/admin`
   - `APP_URL` — where the app is served (used for Stripe redirect URLs)

3. Create the database tables:

   ```bash
   npm run prisma:migrate
   ```

4. Create the Stripe product and prices, then paste the printed IDs into `.env`:

   ```bash
   npm run seed:stripe
   ```

5. Set up the Stripe webhook (locally, use the [Stripe CLI](https://stripe.com/docs/stripe-cli)):

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Copy the printed signing secret into `STRIPE_WEBHOOK_SECRET` in `.env`.
   In production, add a webhook endpoint in the Stripe dashboard pointing at
   `<APP_URL>/api/webhooks/stripe`, subscribed to at least
   `checkout.session.completed` and `customer.subscription.deleted`.

6. Run the app:

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` for the customer signup flow and
   `http://localhost:3000/admin` for the admin dashboard.

## Notes / next steps

- Customer notification emails (e.g. "you've been approved") aren't wired
  up yet — the admin currently has to share the status link manually, or
  you can add an email provider (Resend, Postmark, etc.) in the approve
  route.
- Only one product (Sourdough) is modeled. Adding more bread types would
  mean turning `frequency`/price into a per-product selection instead of
  the current fixed plan constants in `lib/pricing.ts`.
- Next.js is pinned to the latest `14.2.x` patch release to pick up
  security fixes while staying on the stable App Router API used
  throughout this app.
