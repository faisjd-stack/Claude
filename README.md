# Neighborhood Sourdough

A simple subscription ordering app for a local bread delivery business.

## How it works

1. A customer signs up on the home page with their name, address, delivery
   day (Tuesday or Thursday), and delivery frequency (weekly or every other
   week).
2. Their address is geocoded and checked against the delivery radius (see
   **Auto-approval** below). If it's within range, the account is
   auto-approved immediately; otherwise it starts in **Pending** status for
   manual review.
3. They get a private status link (`/status/[token]`) to check their
   account — bookmark it, there are no customer logins/passwords.
4. The bakery owner reviews anything left pending on `/admin/dashboard`
   (e.g. addresses just outside the radius, or ones that couldn't be
   geocoded) and **Approves** or **Rejects** them. Auto-approved accounts
   can still be **Rejected** from the dashboard before they set up payment,
   as a safety net against a bad auto-approval.
5. Once approved (automatically or manually), the customer's status page
   shows a "Set up monthly payment" button, which starts a Stripe Checkout
   subscription.
6. When Stripe confirms the subscription, a webhook marks the account
   **Active** and deliveries begin on their chosen day.

Pricing: $8/loaf. Billed monthly at a flat rate based on plan — weekly
(4 loaves/month) or biweekly (2 loaves/month). See `lib/pricing.ts`.

## Auto-approval

Signups within `DELIVERY_RADIUS_MILES` (default 1 mile) of
`DELIVERY_ORIGIN_QUERY` (default `"Custer Creek Farms, Frisco, TX"`) are
approved automatically — no manual review needed before they can pay and
start receiving deliveries. Addresses outside that radius, or addresses
that fail to geocode, fall back to the manual pending queue.

Geocoding is done via **OpenStreetMap's Nominatim** (`lib/geocode.ts`) —
free, no API key required. Its usage policy caps requests at ~1/second
(enforced here) and asks for an identifying `NOMINATIM_USER_AGENT` with
real contact info, but it isn't intended for heavy production traffic. For
a single neighborhood's signup volume this is fine; if volume grows,
swap `geocodeAddress` in `lib/geocode.ts` for a paid geocoder (Google Maps
or Mapbox) instead.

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
   - `DELIVERY_ORIGIN_QUERY` / `DELIVERY_RADIUS_MILES` — auto-approval radius (see below)
   - `NOMINATIM_USER_AGENT` — identify yourself to the free geocoding service (see below)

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
