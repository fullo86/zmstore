# Deployment Guide

This guide targets a Linux VPS with Node.js 20+, MySQL 8, and a reverse proxy
(Nginx/Caddy). The app is a standard Next.js server; it needs a long-running Node
process (not a static export) because it uses cookies, Server Actions, and Sequelize.

## 1. Requirements

- Node.js 20 LTS or 22 LTS
- MySQL 8.x
- 1–2 vCPU / 1–2 GB RAM minimum for a small store
- Domain + HTTPS (required for `Secure` cookies and Midtrans callbacks)

## 2. Environment Variables

Create `.env` on the server (never commit it):

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_STORE_NAME=ZMSTORE

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ecommerce_db
DB_USER=zmstore
DB_PASSWORD=strong-database-password

AUTH_SECRET=generate-a-64-char-random-string
AUTH_URL=https://your-domain.com

MIDTRANS_SERVER_KEY=Mid-server-REAL_KEY
MIDTRANS_CLIENT_KEY=Mid-client-REAL_KEY
MIDTRANS_IS_PRODUCTION=true

RAJAONGKIR_API_KEY=real-rajaongkir-key
RAJAONGKIR_BASE_URL=https://rajaongkir.komerce.id/api/v1
RAJAONGKIR_MOCK=false

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# EMAIL / SMTP (opsional tetapi sangat disarankan di production)
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
EMAIL_FROM="ZMSTORE <no-reply@your-domain.com>"
EMAIL_REPLY_TO=hello@your-domain.com
EMAIL_DEV_MODE=smtp

# Wajib diisi; endpoint cron menolak semua request selama kosong.
CRON_SECRET=random-cron-secret
```

Generate `AUTH_SECRET` with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> `AUTH_SECRET` shorter than 32 characters makes the app fail at boot (intentional).

## 3. Database Setup

Create a dedicated MySQL user and database:

```sql
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'zmstore'@'localhost' IDENTIFIED BY 'strong-database-password';
GRANT ALL PRIVILEGES ON ecommerce_db.* TO 'zmstore'@'localhost';
FLUSH PRIVILEGES;
```

Run migrations and seed only what you need:

```bash
npx sequelize-cli db:migrate
# First deploy only — seeds demo data. Skip on real production if undesired.
npx sequelize-cli db:seed:all
```

For existing installations upgrading to the email/ZMSTORE release, run the four new
migrations (they are safe to run once via `db:migrate`):

| Migration | What it does |
| --- | --- |
| `009-create-email-logs.cjs` | Creates `email_logs` and inserts `email_logs.view` permission |
| `010-create-email-verification-tokens.cjs` | Creates hashed email verification tokens |
| `011-rebrand-zmstore.cjs` | Idempotently rebrands settings, primary brand, coupon, demo emails |
| `012-seed-email-settings.cjs` | Ensures the email verification/admin notification settings exist |

After migration, verify in **Admin → Settings → Email** that `require_email_verification`
and `notify_admin_new_order` are enabled as desired.

**Never** run `sequelize.sync({ force: true })` or `sync({ alter: true })` in production.
Schema changes must be added as new migration files.

If you skip seeders entirely, create the first SUPER_ADMIN with a one-off script or
run the RBAC seeder (`001-seed-rbac-users.cjs`) and then change the demo passwords.

## 4. Build & Run

```bash
npm ci
npm run build
npm start          # listens on :3000 by default
```

Use a process manager (systemd or PM2). Example systemd unit:

```ini
[Unit]
Description=ZMSTORE Next.js
After=network.target mysql.service

[Service]
Type=simple
WorkingDirectory=/var/www/zmstore
EnvironmentFile=/var/www/zmstore/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5
User=www-data

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now zmstore
```

Create a persistent, writable upload directory and keep it outside the release artifact:

```bash
sudo mkdir -p /var/www/zmstore/storage/uploads
sudo chown -R www-data:www-data /var/www/zmstore/storage/uploads
```

On multi-instance or container deployments, mount `storage/uploads` on shared persistent
storage. The Next.js process writes validated images there at runtime and serves them
through `/uploads/[...path]`.

## 5. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate     /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    client_max_body_size 55m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

`X-Forwarded-For` is used by the activity log, so keep it set at the proxy.

`client_max_body_size 55m` matches `experimental.serverActions.bodySizeLimit` in
`next.config.ts`, which allows a product form with up to 10 images of 5 MB each.
Lower it only if you also lower the upload limits.

## 5.1 Rate Limiting

Auth actions, newsletter/review submissions, the Midtrans webhook, and payment
status polling use the in-memory limiter in `src/lib/rate-limit.ts` keyed by
client IP (`X-Forwarded-For`) and, where relevant, email/user/token. It is
single-instance only: for multiple app instances or serverless deployments,
replace the bucket store with a shared backend (for example Redis) behind the
same `checkRateLimit` API. Keep the proxy header above accurate so all instances
see the real client IP.

## 6. Midtrans Go-Live Checklist

1. Log in to the Midtrans dashboard and switch to **Production**.
2. Copy production **Server Key** and **Client Key** into `.env`.
3. Set `MIDTRANS_IS_PRODUCTION=true` and restart the app.
4. Set **Payment Notification URL**:
   `https://your-domain.com/api/webhooks/midtrans`
5. Optionally set the Finish/Unfinish URLs to
   `https://your-domain.com/payment/<order_number>` (the app uses its own status pages).
6. Do a low-value real transaction and confirm:
   - webhook returns HTTP 200,
   - `payment_notifications` contains the raw payload,
   - `payments.status` becomes `PAID`,
   - `orders.payment_status` becomes `PAID` and stock is unchanged (reserved earlier).
7. Verify a tampered signature/amount is rejected (HTTP 4xx) and logged.

Refunds and status sync are disabled automatically when `MIDTRANS_SERVER_KEY` is empty.

## 7. RajaOngkir

- Set a real `RAJAONGKIR_API_KEY` and `RAJAONGKIR_MOCK=false`.
- Configure the shipping origin (`origin_district_id`, `origin_label`) in
  **Admin → Settings**.
- Store pickup always costs `Rp 0` and does not require RajaOngkir.
- In development only, `RAJAONGKIR_MOCK=true` returns deterministic rates.

## 8. Email / SMTP

The app uses Nodemailer with standard SMTP. Supported providers include Gmail
(App Password), Brevo, Mailtrap, Resend SMTP, Amazon SES, and self-hosted Postfix.

1. Create an SMTP user and verify the sending domain (SPF/DKIM/DMARC recommended).
2. Fill `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`,
   `EMAIL_FROM`, and `EMAIL_REPLY_TO`.
3. Set `EMAIL_DEV_MODE=smtp` in production. Without a configured transport the app
   records `SKIPPED` logs instead of sending; it never fails the main business action.
4. Restart the app.

Provider examples:
```env
# Gmail (requires 2-Step Verification + App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=you@gmail.com
SMTP_PASSWORD=your-16-char-app-password

# Brevo
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false

# Mailtrap (sandbox)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
```

Email events: verification, welcome, password reset, password changed, order created,
payment instructions, payment success/failed, order cancelled/expired/processing/shipped/
delivered, refund processed, payment reminder, admin new order, admin payment received,
and newsletter confirmation. Order emails are idempotent per `(order_id, template)` and
can be resent from **Admin → Email Logs**. Admin notifications use
`store_settings.store_email` and honor `notify_admin_new_order`.

Delivery failures are logged in `email_logs` with `FAILED` status; the store continues to
work. Monitor failed rows and configure provider webhooks/bounce handling separately.

## 9. Cron: Payment Expiry & Reminders

Set `CRON_SECRET` to a long random value. The endpoint refuses requests when it is empty.

```bash
curl -X POST https://your-domain.com/api/cron/payments \
  -H "Authorization: Bearer $CRON_SECRET"
```

Run every 5–15 minutes via system cron, a scheduler, or your platform's cron feature:

```cron
*/10 * * * * curl -fsS -X POST https://your-domain.com/api/cron/payments -H "Authorization: Bearer $CRON_SECRET" >/dev/null
```

The job expires stale `PENDING` payments and sends payment reminders for orders expiring
within ~3 hours. Both operations are idempotent; concurrent calls are safe.

## 10. Security Hardening

- Serve only over HTTPS; session cookies become `Secure` in production.
- Restrict MySQL to localhost / private network.
- Keep `.env` permission `600` and owned by the app user.
- Change all seeded demo passwords immediately.
- Restrict `/admin` by network/VPN if possible, in addition to RBAC.
- Set up log rotation for the Node process and MySQL.
- Back up the database daily (`mysqldump --single-transaction`).
- Rotate `AUTH_SECRET` only with a planned session invalidation (all users re-login).
- Monitor failed webhook responses and payment amount mismatches.

## 11. Backups

```bash
mysqldump --single-transaction --routines --triggers \
  -u zmstore -p ecommerce_db | gzip > /backups/zmstore-$(date +%F).sql.gz
```

Test restores periodically. Uploaded media (Cloudinary) is backed up by the provider.

## 12. Post-Deploy Smoke Test

1. `GET /` returns 200 and styles are applied (Tailwind CSS bundle is non-trivial in size).
2. Register a customer and confirm the verification email arrives; open `/verify-email?token=...`.
3. Login, add to cart, checkout with **pickup** (works without RajaOngkir).
4. Confirm `order-created` and `admin-new-order` rows appear in **Admin → Email Logs**.
5. Payment page shows Midtrans instructions (or a clear configuration notice).
6. Complete a sandbox payment; webhook updates the order to PAID and `payment-success` is sent once.
7. Request forgot-password; confirm the reset email and that a password-changed email follows.
8. Call `/api/cron/payments` with and without the bearer token (200 vs 401).
9. Admin login, dashboard renders charts, product CRUD works, email logs filter/resend work.
10. CSV export downloads with a UTF-8 BOM and a `zmstore-*.csv` filename.
11. `npm test`, `npx tsc --noEmit`, `npm run lint` pass in CI.
