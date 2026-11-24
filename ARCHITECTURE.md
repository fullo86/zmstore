# Architecture

## 1. Layered Structure

```
Request → app/ (RSC page or route handler)
        → actions/ (Server Actions: auth guard + Zod + orchestration)
        → services/ (business rules, transactions)
        → models/ (Sequelize models + associations)
        → MySQL 8
```

Rules of thumb:
- **Pages/components never trust client input.** Prices, discounts, shipping, tax,
  and totals are always recomputed in `services/order.service.ts`.
- **Server Actions** (`src/actions/**`) guard with `requireAdmin(permission)` or the
  current customer, validate with Zod, then call a service.
- **Services** own Sequelize transactions and domain invariants (stock, status
  transitions, coupon usage, payment idempotency).
- **Models** only define schema and small domain helpers (e.g. `Product.effectivePrice`,
  `Coupon.discountFor`, `ProductVariant.label`).

## 2. Data Model (ERD overview)

```
roles ──< role_permissions >── permissions
  │
  └──< users ──< user_addresses
        │  ├──< carts ──< cart_items >── products
        │  ├──< wishlists ──< wishlist_items >── products
        │  ├──< orders ──< order_items >── products
        │  │        ├──< order_status_histories
        │  │        ├──< shipments
        │  │        ├──< payments ──< payment_notifications
        │  │        │        └──< refunds
        │  │        └──< coupon_usages >── coupons
        │  └──< reviews >── products
        │
categories ──< categories (self, parent_id)
categories ──< products >── brands
products ──< product_images
products ──< product_variants
products ──< product_attribute_values >── product_attributes
products ──< inventory_transactions >── users
products ──< reviews

banners
newsletter_subscribers
shipping_services
store_settings
activity_logs >── users
```

### Tables (34 application tables)
Auth & users: `roles`, `permissions`, `role_permissions`, `users`, `user_addresses`.
Catalog: `categories`, `brands`, `products`, `product_images`, `product_variants`,
`product_attributes`, `product_attribute_values`, `inventory_transactions`.
Shopping: `carts`, `cart_items`, `wishlists`, `wishlist_items`.
Orders: `orders`, `order_items`, `order_status_histories`.
Payments: `payments`, `payment_notifications`, `refunds`.
Shipping: `shipments`, `shipping_services`.
Promotions: `coupons`, `coupon_usages`, `banners`, `reviews`.
System: `store_settings`, `activity_logs`, `newsletter_subscribers`, `email_logs`,
`email_verification_tokens`.

Schema is created exclusively by `database/migrations/*.cjs` (12 migrations).
Data is seeded by `database/seeders/*.cjs` (4 seeders).

## 3. Authentication & Authorization

- Session: JWT signed with `jose` (`HS256`), stored in cookie `zms_session`, 7 days.
  Issuer is `zmstore`; legacy `lmr_session` cookies and the `lumiere-store` issuer are
  still accepted and replaced on the next login.
- `src/lib/auth.ts`:
  - `getCurrentUser()` → cached lookup of user + role + permissions.
  - `requireAdmin(permission?)` → redirect to `/admin/login` or `/login` if unauthorized.
  - `can(user, permission)` → permission check used by API routes/navigation.
- Admin route group `src/app/admin/(dashboard)/layout.tsx` calls `requireAdmin()` once;
  every page then calls `requireAdmin("<permission>")` for module-level access.
- Sidebar navigation is filtered by permission for UX, but security is enforced server-side.

### Permission matrix (seeded)
| Permission | SUPER_ADMIN | ADMIN | STAFF |
| --- | :-: | :-: | :-: |
| dashboard.view | ✓ | ✓ | ✓ |
| products.view | ✓ | ✓ | ✓ |
| products.create/update/delete | ✓ | ✓ | — |
| categories.manage / brands.manage | ✓ | ✓ | — |
| inventory.manage | ✓ | ✓ | ✓ |
| orders.view / orders.update | ✓ | ✓ | ✓ |
| orders.cancel | ✓ | ✓ | — |
| payments.view | ✓ | ✓ | — |
| shipping.manage | ✓ | ✓ | ✓ |
| customers.view | ✓ | ✓ | — |
| coupons/banners.manage | ✓ | ✓ | — |
| reviews.manage | ✓ | ✓ | ✓ |
| reports.view | ✓ | ✓ | — |
| settings.manage | ✓ | ✓ | — |
| email_logs.view | ✓ | ✓ | — |
| staff.manage | ✓ | — | — |

## 4. Core Flows

### 4.1 Cart
- Guest cart lives in the signed `zms_cart` cookie (product, variant, quantity); the
  legacy `lmr_cart` cookie is read during the transition.
- Logged-in cart lives in `carts` / `cart_items`.
- On login/register, `mergeGuestCart(userId)` merges cookie lines into the DB cart and clears the cookie.
- `getCart()` re-reads products/variants and recomputes line prices from the database.

### 4.2 Checkout (`src/services/order.service.ts`)
0. For logged-in users, require a verified email when
   `store_settings.require_email_verification=true` (guest checkout is unchanged).
1. Validate payload and load cart server-side.
2. Recalculate each line price from `Product.effectivePrice` / variant price.
3. Validate coupon (`validateCoupon`) and compute discount.
4. Recompute shipping cost (RajaOngkir or pickup `0`); never trust client cost.
5. Compute tax from `store_settings.tax_percent` if enabled.
6. Open a Sequelize transaction:
   - lock product/variant rows (`FOR UPDATE`),
   - verify stock, decrement stock, write `inventory_transactions`,
   - create `orders`, `order_items`, `shipments`, initial `order_status_histories`,
   - record `coupon_usages`.
7. Commit, then create the Midtrans payment (outside the transaction) when configured.
8. Attach guest order access cookie `zms_guest_orders` for anonymous checkout (legacy
   `lmr_guest_orders` is still read), then queue order emails after commit.

### 4.3 Payment (Midtrans Core API)
- `src/lib/midtrans.ts` wraps `POST /v2/charge`, `GET /v2/{id}/status`,
  `POST /v2/{id}/cancel`, `POST /v2/{id}/refund`, and `GET /v2/card/register`.
- `provider_order_id` maps the Midtrans order id back to a `payments` row.
- Supported methods: BCA/BNI/BRI/Permata/CIMB VA, Mandiri Bill, QRIS, GoPay,
  ShopeePay, Indomaret, Alfamart, credit/debit card.
- Webhook `POST /api/webhooks/midtrans`:
  1. Parse body and read `order_id`, `status_code`, `gross_amount`, `signature_key`.
  2. Verify `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`.
  3. Persist the raw notification in `payment_notifications`.
  4. Locate the payment by `provider_order_id`; reject unknown orders.
  5. Compare `gross_amount` to the stored amount; reject mismatches.
  6. Map `transaction_status` + `fraud_status` to internal status.
  7. Update payment/order idempotently (no duplicate side effects).
  8. On settlement/capture: mark order `PAID`, set `paid_at`, add status history,
     decrement nothing more (stock already reserved at checkout).
  9. On expire/cancel/deny: mark failed/expired and allow restock via cancellation rules.

> Stock is reserved at order creation, not at payment. Unpaid orders can be cancelled
> by the customer/admin, which restocks inventory transactionally.

### 4.4 Order status transitions
```
PENDING → PROCESSING | CANCELLED
PROCESSING → PACKED | CANCELLED
PACKED → SHIPPED | CANCELLED
SHIPPED → DELIVERED
DELIVERED → COMPLETED
COMPLETED → (terminal)
CANCELLED → (terminal)
```
- `CANCELLED` is blocked for paid orders until a refund is processed.
- `SHIPPED` requires a tracking number for courier shipments.
- Every transition writes `order_status_histories` with actor/note.

### 4.5 Admin activity logging
`src/lib/activity.ts` records actor, action, subject, description, IP, user agent, and
JSON properties into `activity_logs`. Logging failures never break the main operation.

### 4.6 Transactional email
```
service/action ──commit──▶ queueOrderEmail()/queueMail()
                              │ (after(), fire-and-forget)
                              ▼
                     render template (inline CSS + text)
                              │
                              ▼
                    Nodemailer transport / log mode
                              │
                              ▼
                         email_logs
```
- `src/lib/mailer.ts` owns the pooled SMTP transport, retries, plain-text fallback, and
  logging. `sendMail` never throws.
- `src/services/notification.service.ts` centralizes order emails, loads order/payment/
  shipment/history/refund data, escapes HTML, and enforces idempotency per
  `(order_id, template)` (`SENT`/`SKIPPED`) unless an admin forces a resend.
- Admin templates are gated by `notify_admin_new_order` and sent to `store_email`.
- Email failures are recorded as `FAILED` and never roll back the business transaction.
- `/api/cron/payments` (Bearer `CRON_SECRET`) expires stale payments and sends reminders
  for orders expiring within ~3 hours.
- Verification: raw token sent by email; only its SHA-256 hash is stored (24h, single use).
  Password reset tokens are hashed with a 1h expiry and produce a password-changed email.

### 4.7 Rate limiting
`src/lib/rate-limit.ts` exposes a small in-memory sliding-window counter
(`checkRateLimit`) plus `getClientIp`/`ipRateKey`. It is applied to login, register,
forgot/reset password, resend verification, newsletter subscribe/unsubscribe, review
submission, the Midtrans webhook (300/min/IP), and payment-status polling (120/min/IP).
Keys combine the client IP with email, user id, or product where useful. The store is
per Node process; multi-instance deployments should swap it for Redis behind the same
functions.

## 5. API Routes

| Route | Purpose |
| --- | --- |
| `POST /api/webhooks/midtrans` | Midtrans notification (signature + amount validation) |
| `GET /api/payments/[orderNumber]/status` | Poll latest payment / sync from Midtrans |
| `GET /api/shipping/search` | RajaOngkir destination search |
| `POST /api/shipping/rates` | Shipping cost calculation |
| `GET /api/admin/reports/export` | CSV export (sales / products), permission-gated |
| `GET/POST /api/cron/payments` | Expire stale payments + send reminders (Bearer `CRON_SECRET`) |

Webhook and payment-status routes return HTTP 429 with `Retry-After` when their
per-IP rate limit is exceeded.

## 6. Rendering & Caching
- All dynamic storefront/admin pages declare `dynamic = "force-dynamic"` because they
  depend on cookies, session, or live inventory.
- Mutations call `revalidatePath` for affected storefront/admin routes.
- Tailwind v4 is processed by the `@tailwindcss/turbopack` loader configured in
  `next.config.ts`.

## 7. Failure Modes & Defensive Choices
- If Midtrans keys are missing: order creation succeeds, payment creation is skipped,
  UI explains configuration is required, and no payment is marked paid.
- If RajaOngkir keys are missing: pickup still works; courier rates require either a key
  or `RAJAONGKIR_MOCK=true` in development.
- Webhook replay is safe: status updates are idempotent and raw notifications are logged.
- Overselling is prevented by row locks plus stock checks inside the checkout transaction.
