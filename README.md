# ZMSTORE — E-Commerce Storefront & Admin

A production-minded e-commerce application for the Indonesian market. The storefront
takes its visual language from the Colorlib **ColoShop** layout and is rebuilt with
Next.js App Router, while the admin panel provides a complete back-office for catalog,
orders, payments, shipping, marketing, reports, and access control.

All UI copy is in **Indonesian** and all prices are in **IDR (Rp)**.

---

## 1. Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.4.6` (App Router, Turbopack) |
| Language | TypeScript (strict) |
| UI | React `19.3`, Tailwind CSS v4, Radix UI, lucide-react, sonner |
| Charts | Recharts |
| Forms & validation | React Hook Form + Zod |
| Database | MySQL 8 |
| ORM | Sequelize `6` + mysql2 (migrations & seeders via `sequelize-cli`) |
| Auth | Custom JWT session cookie (`jose`), bcryptjs |
| Payments | **Midtrans Core API only** (`/v2` charge, status, cancel, refund, card register) |
| Shipping | RajaOngkir (Komerce V2 API) with optional local mock for development |
| Media | Local uploads (`storage/uploads`), optional Cloudinary helper |
| Email | Nodemailer (`nodemailer`), inline-CSS HTML templates, optional SMTP |
| State | Zustand (cart/wishlist UI), server-side cart source of truth |
| Tests | Vitest |

> **No Prisma, no Laravel/PHP, no Snap.** Midtrans is integrated exclusively through
> the Core API; there is no Snap token, Snap redirect, or Snap.js anywhere.

---

## 2. Features

### Storefront
- Homepage: hero banners, categories, new arrivals, best sellers, sale products, promo, newsletter.
- Shop with keyword search, category/brand filters, price range, sorting, and pagination.
- Category pages, product detail with image gallery, variants, stock, reviews.
- Cart for guests (signed cookie) and logged-in users (database), automatically merged on login/register.
- Wishlist (login required).
- Checkout with saved address or new address, RajaOngkir shipping rates or store pickup.
- Server-side price/coupon/shipping/tax recalculation; stock locking and oversell prevention in a transaction.
- Payment instructions page (VA number, QRIS QR, e-wallet deeplink, retail code), live status polling.
- Guest order tracking via a scoped `zms_guest_orders` cookie (legacy `lmr_guest_orders`
  is still accepted during the transition).
- Account area: dashboard, orders + detail, profile, addresses, my reviews.
- Auth: register, login, logout, forgot/reset password, email verification (24h token),
  resend verification from the account banner (3× per 15 minutes).
- Checkout requires a verified email for logged-in customers when
  `require_email_verification=true` (default); guest checkout is unchanged.
- Transactional email: verification, welcome, reset password, password changed,
  order lifecycle, payment lifecycle, refund, payment reminder, newsletter confirmation.
- Order cancellation for unpaid orders (restocks inventory).
- Informational pages: contact, FAQ, shipping & returns, privacy policy, terms & conditions.
- Public order status page for guests (scoped cookie) and logged-in owners.

### Admin (`/admin`)
- Dashboard analytics: revenue, orders, customers, low stock, charts, recent orders, top customers.
- Products: list/search/filter, create/edit, images, variants, publish/archive, delete.
- Categories & brands (CRUD, parent categories).
- Inventory: overview, per-variant stock, manual adjustments with audit log, movement history.
- Orders: list/filter/date range, detail, status transitions with validation, cancel, tracking.
- Payments: transaction monitor, status sync, refund (Midtrans-gated).
- Shipping: shipment list, courier/tracking/status updates.
- Customers: list, detail, spending stats, block/unblock.
- Coupons, banners, review moderation.
- Reports: sales/product reports, CSV export.
- Settings: store identity, social, shipping origin, tax, payment toggles, SEO, maintenance mode.
- Staff & roles: create/edit/deactivate staff, role assignment.
- Activity logs: audit trail of admin actions.
- Email logs: read-only monitor (`/admin/email-logs`) with status/template filters,
  pagination, and an optional manual resend (idempotent unless forced).

### Roles & Permissions
| Role | Summary |
| --- | --- |
| `SUPER_ADMIN` | Full access including staff and settings |
| `ADMIN` | Catalog, orders, payments, marketing, reports, settings |
| `STAFF` | View products/orders, update orders, inventory, reviews, shipping |
| `CUSTOMER` | Storefront account only |

Permissions are seeded into `roles`, `permissions`, `role_permissions` and enforced
server-side by `requireAdmin(permission)` in every admin page and server action.

---

## 3. Project Structure

```
ecommerce/
├── database/
│   ├── config/config.cjs          # Sequelize CLI config (reads .env)
│   ├── migrations/                # 12 migrations / 34 tables
│   └── seeders/                   # RBAC/users, catalog, content, demo orders
├── src/
│   ├── actions/                   # Server Actions (storefront + admin)
│   │   └── admin/                 # catalog, orders, inventory, marketing, system
│   ├── app/
│   │   ├── (store)/               # Public storefront route group
│   │   ├── admin/
│   │   │   ├── (dashboard)/       # Guarded admin pages
│   │   │   └── login/             # Standalone admin login
│   │   └── api/                   # Webhook, payment status, shipping, cron, CSV export
│   ├── components/
│   │   ├── store/                 # Storefront UI
│   │   ├── admin/                 # Admin shell, charts, forms, actions
│   │   └── ui/                    # Shared primitives
│   ├── lib/                       # env, auth, db, midtrans, rajaongkir, settings, validations
│   │   └── email/                 # layout, brand, templates (inline CSS + plain text)
│   ├── models/                    # Sequelize models + associations
│   └── services/                  # Business logic (order, payment, cart, coupon, ...)
├── tests/                         # Vitest unit tests
├── docs/                          # Architecture, deployment, progress
└── next.config.ts                 # Turbopack Tailwind loader, image domains
```

---

## 4. Getting Started

### 4.1 Prerequisites
- Node.js 20+ (Node 22 recommended)
- MySQL 8.x reachable on `127.0.0.1:3306`

### 4.2 Install
```bash
npm install
```

### 4.3 Environment
Copy the example file and fill in values:
```bash
cp .env.example .env
```
At minimum set:
```env
AUTH_SECRET=some-long-random-string-at-least-32-chars
DB_NAME=ecommerce_db
DB_USER=root
DB_PASSWORD=
```
`AUTH_SECRET` is validated at boot and **must be at least 32 characters**.

### 4.4 Database
```bash
npx sequelize-cli db:create
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```
Reset from scratch (development only):
```bash
npx sequelize-cli db:drop && npx sequelize-cli db:create && npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all
```
> Migrations are the only schema mechanism. Never use `sequelize.sync({ force })` or
> `sequelize.sync({ alter })` in production.

Email/rebrand migrations added in this milestone:

| Migration | Purpose |
| --- | --- |
| `009-create-email-logs.cjs` | `email_logs` table + `email_logs.view` permission |
| `010-create-email-verification-tokens.cjs` | hashed verification tokens (24h) |
| `011-rebrand-zmstore.cjs` | idempotent LUMIÈRE → ZMSTORE data migration (settings, brand, coupon, demo emails) |
| `012-seed-email-settings.cjs` | ensures the two new email setting rows exist (idempotent) |

Migration 011 intentionally keeps `LMR-` order/SKU prefixes, legacy `lmr_*` cookie names,
and the `lumiere-store` issuer untouched for backward compatibility.

### 4.5 Run
```bash
npm run dev
```
- Storefront: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> (redirects to `/admin/login`)

### 4.6 Verify
```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

---

## 5. Seed Accounts

| Role | Email | Password |
| --- | --- | --- |
| SUPER_ADMIN | `superadmin@zmstore.id` | `Super123!` |
| ADMIN | `admin@zmstore.id` | `Admin123!` |
| STAFF | `staff@zmstore.id` | `Staff123!` |
| CUSTOMER | `customer@zmstore.id` | `Customer123!` |

Demo seed data: 18 products, 67 variants, 10 orders, 9 payments, 8 reviews, 5 banners,
4 coupons (`WELCOME10`, `HEMAT50K`, `ZMSTORE20`, `WEEKEND15`). Seeded accounts are
already email-verified.

> Change all seeded passwords before deploying to production.

---

## 6. Integrations

### 6.1 Midtrans (Core API)
Set:
```env
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxx
MIDTRANS_IS_PRODUCTION=false
```
Activation checklist:
1. Register/login at <https://dashboard.sandbox.midtrans.com>.
2. Copy **Server Key** and **Client Key** from Settings → Access Keys.
3. Configure the **Payment Notification URL** to
   `https://your-domain.com/api/webhooks/midtrans`.
4. The webhook verifies the `SHA512(order_id + status_code + gross_amount + server_key)`
   signature, validates the amount against the stored payment, logs the raw notification,
   and processes idempotently.
5. Switch `MIDTRANS_IS_PRODUCTION=true` and use production keys when going live.

If keys are absent, checkout can still create an order, but **no payment is created**
and the UI states that Midtrans must be configured. There is no fake "paid" path.

### 6.2 RajaOngkir (Komerce V2)
```env
RAJAONGKIR_API_KEY=your-key
RAJAONGKIR_BASE_URL=https://rajaongkir.komerce.id/api/v1
RAJAONGKIR_MOCK=true
```
`RAJAONGKIR_MOCK=true` is a **development-only** fallback that returns deterministic
local shipping rates so checkout can be exercised without a key. Store pickup always
costs `Rp 0` and works without any key. Set `RAJAONGKIR_MOCK=false` in production.

### 6.3 Cloudinary (optional)
```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```
Product, banner, category, and brand images are uploaded by admins and stored locally
under `storage/uploads/<folder>/` (outside `public/`, served by `/uploads/[...path]`).
The folder must be writable and backed up. The Cloudinary env vars remain optional for
the existing helper; the admin upload UI does not require Cloudinary.

### 6.4 Email / SMTP (Nodemailer)
Email is optional. Without SMTP credentials the app still works: in development
`EMAIL_DEV_MODE=log` (default) writes `SKIPPED` rows to `email_logs` and prints the
subject, recipient, and links to the server console.

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
EMAIL_FROM="ZMSTORE <no-reply@zmstore.id>"
EMAIL_REPLY_TO=hello@zmstore.id
EMAIL_DEV_MODE=smtp
```

- `EMAIL_DEV_MODE=log` is forced outside production unless explicitly set to `smtp`.
- `SMTP_SECURE=true` for implicit TLS (usually port 465); keep `false` for STARTTLS (587).
- Gmail requires an **App Password** (2-Step Verification enabled). Brevo, Mailtrap,
  Resend SMTP, and Amazon SES all work with the same variables.
- Email sending is fire-and-forget after the main transaction commits (via `after()`),
  so an SMTP failure never fails registration, checkout, cancellation, or the Midtrans webhook.
- Every attempt is recorded in `email_logs`; order emails are idempotent per
  `(order_id, template)` for `SENT`/`SKIPPED` rows.
- Admin notifications go to `store_settings.store_email` and can be disabled with
  `notify_admin_new_order=false` in **Admin → Settings → Email**.
- Manage delivery/retry from **Admin → Email Logs** (`email_logs.view` permission).
- Password reset links are valid for 1 hour; verification links for 24 hours. Only token
  hashes are stored. In non-production the forgot-password response also returns `resetUrl`
  for manual testing.

### 6.5 Cron: Payment Expiry & Reminders
`GET|POST /api/cron/payments` expires stale `PENDING` payments and sends payment reminders
for orders expiring within ~3 hours. It is protected by a bearer secret and rejects every
request when `CRON_SECRET` is empty.

```env
CRON_SECRET=generate-a-long-random-string
```

```bash
curl -X POST https://your-domain.com/api/cron/payments \
  -H "Authorization: Bearer $CRON_SECRET"
```

Schedule it every 5–15 minutes (crontab example):
```cron
*/10 * * * * curl -fsS -X POST https://your-domain.com/api/cron/payments -H "Authorization: Bearer $CRON_SECRET" >/dev/null
```

The endpoint returns `{ ok, ranAt, expiry: { checked, expired }, reminders: { checked, sent, skipped, failed } }`.
It is safe to call concurrently: expiry and reminders are idempotent.

---

## 7. Security Notes

- Session cookie `zms_session` is `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
  Legacy `lmr_session` cookies are still read during the transition and replaced on the
  next login. Cart/guest-order cookies follow the same `zms_*` + legacy-fallback pattern.
- JWT issuer is `zmstore`; tokens with the legacy `lumiere-store` issuer are accepted
  until they expire (7 days).
- Passwords hashed with bcrypt; reset and email-verification tokens stored hashed with expiry.
- Email HTML escapes all dynamic values; email sends never block the primary transaction.
- All admin pages/actions call `requireAdmin(permission)`; navigation is also filtered by permission.
- Zod validates every server action and checkout payload.
- Checkout recalculates product prices, coupon discount, shipping cost, tax, and totals
  server-side inside a Sequelize transaction with row locks to prevent overselling.
- Midtrans webhook signature uses constant-time comparison and validates the gross amount.
- Rate limiting (`src/lib/rate-limit.ts`) protects login, registration, password reset,
  email verification resends, newsletter/review submissions, the Midtrans webhook, and
  payment-status polling. Keys combine client IP with email/user where relevant. The
  default store is in-memory (single instance); use Redis for multiple instances.
- Activity log records admin actions (actor, action, subject, IP, user agent).

---

## 8. Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Run the production server |
| `npm run lint` | ESLint |
| `npm test` | Run Vitest unit tests |
| `npm run test:watch` | Watch mode |

Additional docs:
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — data model, flows, layers.
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — production deployment & integration checklist.
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — implementation status and known limitations.

---

## 9. Known Limitations

- Live Midtrans/RajaOngkir/Cloudinary calls were **not** exercised because no API keys
  were available in the build environment. The code paths are implemented and
  documented, but must be validated with sandbox credentials before go-live.
- Live SMTP delivery was not exercised because no credentials were available in the build
  environment. Validate with Mailtrap/sandbox SMTP before go-live; `EMAIL_DEV_MODE=log`
  keeps all flows testable without SMTP.
- `CRON_SECRET` must be configured for `/api/cron/payments`; the endpoint intentionally
  rejects all requests while it is empty.
- Automated browser E2E tests are not included; unit tests cover signature, status
  mapping, validation, utilities, coupon math, checkout totals, HTML escaping, email
  template subjects/CTAs, verification token hashing/expiry, and email idempotency.
