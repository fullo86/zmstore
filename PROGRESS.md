# Implementation Progress

Last verified: 2026-11-22

## Verification Status

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | ✅ clean |
| Lint | `npm run lint` | ✅ clean |
| Unit tests | `npm test` | ✅ 76 passing (8 files) |
| Production build | `npm run build` | ✅ compiles, all routes generated |
| Tailwind CSS | build artifact inspection | ✅ utilities generated (v4 loader wired) |
| MySQL + seed data | SQL count | ✅ 18 products / 67 variants / 10 orders |

## Completed

### Foundation
- ✅ Next.js 16 App Router + TypeScript strict, Tailwind v4 via `@tailwindcss/turbopack`.
- ✅ Sequelize 6 + mysql2, Sequelize CLI config, 12 migrations (34 application tables incl.
  `email_logs` and `email_verification_tokens`).
- ✅ 4 seeders: RBAC/users, catalog, content, demo orders.
- ✅ Models + associations for all tables.
- ✅ Core libs: env (Zod), database, auth (JWT cookie), password, rate limit, utils,
  settings, Midtrans Core API client, RajaOngkir client, Cloudinary, Zod validations,
  activity logging.

### Storefront
- ✅ Layout, header, footer, ColoShop-inspired ZMSTORE design (rebranded from LUMIÈRE).
- ✅ Homepage (banners, categories, new arrivals, best sellers, sale, promo, newsletter).
- ✅ Shop with search/filter/sort/pagination; category pages.
- ✅ Product detail: gallery, variants, stock, reviews, related products, wishlist.
- ✅ Cart: guest cookie + DB cart, merge on login, quantity update/remove.
- ✅ Checkout: saved address/new address, RajaOngkir rates, pickup, coupon, server-side totals.
- ✅ Payment instruction page + status polling + guest order access cookie.
- ✅ Auth pages (register/login/forgot/reset), account dashboard/orders/detail/profile/addresses/reviews.
- ✅ Wishlist (linked from header, account dashboard, and account sidebar via `/wishlist`).
- ✅ Public order status page `/order/[orderNumber]` for owners and guest-cookie holders.
- ✅ Informational pages: Kontak, FAQ, Pengiriman & Retur, Kebijakan Privasi, Syarat & Ketentuan
  (all footer/checkout links now resolve).

### Admin
- ✅ Guarded `(dashboard)` layout, permission-filtered sidebar, standalone `/admin/login`.
- ✅ Dashboard analytics + Recharts (revenue, orders, category sales).
- ✅ Products (list/new/edit/variants/publish/archive/delete), categories, brands.
- ✅ Inventory overview, per-variant stock, adjustments, movement history.
- ✅ Orders list/filter/detail, validated status transitions, cancel, tracking.
- ✅ Payments monitor + sync + refund (Midtrans-gated).
- ✅ Shipping management; customers list/detail/block.
- ✅ Coupons, banners, review moderation.
- ✅ Reports + CSV export (sales/products).
- ✅ Settings (identity, shipping, tax, payment, SEO, maintenance).
- ✅ Staff & roles, activity logs.

### Integrations & Quality
- ✅ Midtrans webhook with SHA512 signature verification, amount validation, raw logging, idempotency.
- ✅ RajaOngkir search/rates API routes + development mock.
- ✅ Vitest setup with 53 tests: Midtrans signature/status mapping, Zod validations, utilities,
  coupon math, and checkout pricing (`calculateOrderTotals`).
- ✅ Checkout totals extracted to pure `src/lib/pricing.ts` (coupon → shipping → tax → grand total)
  and unit-tested; `order.service.ts` now uses the same helper.
- ✅ Fixed model timestamps exposing `created_at`/`updated_at` (resolved account/admin date crashes).
- ✅ Fixed `/shop` brand-count SQL (`Unknown column 'Brand.id'`) and broken wishlist links.
- ✅ Tailwind processing fixed (build previously emitted raw `@theme`).
- ✅ README + architecture + deployment docs.

### Email Notifications & Rebrand
- ✅ Nodemailer integration (`src/lib/mailer.ts`): pooled SMTP transport, 2 retries,
  plain-text fallback, link extraction, `email_logs` recording, and `after()` queueing.
- ✅ `email_logs` admin monitor (`/admin/email-logs`) with status/template filters,
  pagination, and optional resend; permission `email_logs.view` for SUPER_ADMIN/ADMIN.
- ✅ Inline-CSS HTML email layout + 18 Indonesian templates (verification, welcome,
  password reset/changed, order lifecycle, payment lifecycle, refund, reminder, admin,
  newsletter) with HTML escaping and IDR formatting.
- ✅ Central `notification.service.ts` orchestration with idempotency per
  `(order_id, template)`, admin gating via `notify_admin_new_order`, and fire-and-forget
  send after commit (checkout, status transitions, webhook, sync, expire, refund).
- ✅ Email verification: SHA-256 token hash, 24h expiry, `/verify-email`, account banner,
  resend rate limit (3×/15 min), checkout gate behind `require_email_verification`.
- ✅ Forgot/reset password sends real email (1h token), keeps generic response, shows
  `resetUrl` only outside production, and sends a password-changed confirmation.
- ✅ Protected cron `GET|POST /api/cron/payments` (Bearer `CRON_SECRET`) running
  `expireStalePayments()` + payment reminders ~3h before expiry.
- ✅ Rebrand to ZMSTORE: UI copy, metadata, settings defaults, seeders, demo emails,
  coupon `ZMSTORE20`, brand slug `zmstore`, CSV filenames, Cloudinary folder.
- ✅ Idempotent migration `011-rebrand-zmstore.cjs` for settings, primary brand, coupon,
  and demo email domains; migration applied to the development database.
- ✅ Cookies renamed to `zms_session` / `zms_cart` / `zms_guest_orders`; JWT issuer
  `zmstore`; legacy `lmr_*` cookies and `lumiere-store` issuer still accepted.
- ✅ New tests: HTML escaping, template subjects/CTAs, verification token hashing/expiry,
  and email idempotency (76 total tests).

## Smoke Test Results (production build)

| Area | Result |
| --- | --- |
| Storefront routes (`/`, `/shop`, `/cart`, `/login`, `/register`, product, category) | ✅ 200 |
| Informational pages (`/contact`, `/faq`, `/shipping`, `/privacy`, `/terms`) | ✅ 200 |
| Account pages (authenticated customer) | ✅ 200 |
| Wishlist (`/wishlist`, authenticated) | ✅ 200 |
| Public order page | ✅ 200 with owner session / guest cookie, 404 otherwise |
| Admin pages (all 20 modules, SUPER_ADMIN) | ✅ 200 |
| Admin CSV export | ✅ 200 |
| Shipping search / rates API | ✅ 200 |
| Payment status unknown order | ✅ 404 |
| Midtrans webhook invalid signature / missing fields | ✅ 401 / 400 |
| Production server log after full sweep | ✅ no runtime errors |

## Known Limitations / Not Yet Verified

- ⚠️ Live Midtrans, RajaOngkir, and Cloudinary API calls were not executed (no keys in
  the development environment). Validate with sandbox credentials before go-live.
- ⚠️ SMTP delivery was not executed with live credentials; `EMAIL_DEV_MODE=log` was used.
  Validate with Mailtrap/sandbox SMTP before go-live.
- ⚠️ `/api/cron/payments` rejects all requests until `CRON_SECRET` is set.
- ⚠️ No Playwright/browser E2E suite; coverage is unit-level plus manual smoke testing.
- ⚠️ Product images use external URLs; Cloudinary upload UI is not exposed.
- ⚠️ Seeded demo passwords must be changed before any public deployment.

## Suggested Next Steps

1. Configure production SMTP (Gmail App Password/Brevo/Mailtrap) and run a delivery smoke test.
2. Add Playwright E2E for register → verify email → cart → checkout pickup → admin order handling.
3. Add Cloudinary upload endpoint + admin image uploader.
4. Apply rate limiting to all auth and webhook endpoints (helper exists).
5. Add structured logging/metrics and a webhook retry dashboard.
6. Replace remaining legacy cookie/issuer fallbacks after the 7-day session window.
