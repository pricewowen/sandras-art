# Production Environment Variables Reference

**Project:** Sandra Armstrong  
**Last updated:** 2026-07-27  
**Author:** Shiyun Li  

> ⚠️ Never commit secret values to git. All secrets go in Azure Key Vault in production.
> Local development uses `.env` at repo root (see [`.env.example`](../../.env.example)). Per-service `apps/*/.env.example` files list keys for each deployable (docs only — local Spring still loads root `.env`).
>
> **First deploy?** Use the checkbox handoff: [env-production-checklist.md](env-production-checklist.md) (PROJ-317).

---

## api-gateway (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `ARTWORK_SERVICE_URL` | `gateway-artwork-service-url` | Internal App Service URL |
| `COMMISSION_SERVICE_URL` | `gateway-commission-service-url` | Internal App Service URL |
| `AUTH_SERVICE_URL` | `gateway-auth-service-url` | Internal App Service URL |
| `ORDER_SERVICE_URL` | `gateway-order-service-url` | Internal App Service URL |
| `GATEWAY_CORS_ORIGIN_PATTERNS` | — | Comma-separated origin patterns. **Replaces** the property default entirely when set — include localhost patterns plus every Azure frontend origin (dev and prod). |

---

## auth-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `auth-db-url` | `jdbc:postgresql://<host>:5432/auth_db` |
| `SPRING_DATASOURCE_USERNAME` | `auth-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `auth-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Min 256-bit random string (maps to `app.jwt.secret`) |
| `APP_JWT_EXPIRATION_MS` | — | Optional; defaults to `86400000` (24h) via `app.jwt.expiration-ms` |
| `INTERNAL_SERVICE_SECRET` | `internal-service-secret` | Shared with artwork/order/commission/frontend for internal peer calls |
| `ORDER_SERVICE_URL` | `order-service-url` | Direct order-service URL (not gateway) for confirm-email-change ownership fan-out |
| `COMMISSION_SERVICE_URL` | `commission-service-url` | Direct commission-service URL (not gateway) for confirm-email-change ownership fan-out |
| `AZURE_KEY_VAULT_URI` | — | Key Vault URL for OpenRouter + Instagram (`openrouter-api-key`, `instagram-access-token`); Managed Identity get/set |
| `APP_SWAGGER_ENABLED` | — | Default **off**; set `true` only if you need Springdoc UI / `/api-docs` (leave unset/`false` in Azure) |
| `GMAIL_USERNAME` | `gmail-username` | `noreply.sandrasart@gmail.com` |
| `GMAIL_APP_PASSWORD` | `gmail-app-password` | 16-char Gmail App Password |
| `EMAIL_ENABLED` | — | `true` in prod (maps to `app.email.enabled`) |
| `FRONTEND_BASE_URL` | — | Public site URL (password-reset links in emails) |

---

## artwork-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `artwork-db-url` | `jdbc:postgresql://<host>:5432/artwork_db` |
| `SPRING_DATASOURCE_USERNAME` | `artwork-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `artwork-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Same secret as auth-service |
| `INTERNAL_SERVICE_SECRET` | `internal-service-secret` | Artwork → order `POST /orders/internal`; JWT live enabled checks |
| `AUTH_ACCOUNT_STATUS_URL` | — | Auth internal account-status URL (service hostname, not gateway) |
| `APP_SWAGGER_ENABLED` | — | Default **off**; leave unset/`false` in Azure |
| `AZURE_STORAGE_ACCOUNT_NAME` | `blob-account-name` | `sandraartdevstorage` |
| `AZURE_STORAGE_ACCOUNT_KEY` | `blob-account-key` | From Azure Portal → Access keys |
| `AZURE_STORAGE_ENABLED` | — | **`true` in prod** (required for image uploads) |
| `STRIPE_SECRET_KEY` | `stripe-secret-key` | **Required in prod** — enables Stripe Checkout |
| `APP_PAYMENTS_ALLOW_STUB` | — | **Must be unset/`false` in prod.** Local-only: allows `LoggingPaymentAdapter` when Stripe key is blank |
| `STRIPE_SUCCESS_URL` | — | e.g. `https://<frontend>/checkout/success` |
| `STRIPE_CANCEL_URL` | — | e.g. `https://<frontend>/checkout/cancel` |
| `STRIPE_WEBHOOK_SECRET` | `stripe-webhook-secret` | Stripe webhook signing secret |
| `ORDER_SERVICE_URL` | `order-service-url` | Direct order-service URL (not gateway), e.g. `https://…order…` |

> Do **not** set `AZURE_CDN_ENDPOINT`. Images are direct Blob URLs only — see [image-delivery.md](image-delivery.md).

---

## commission-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `commission-db-url` | `jdbc:postgresql://<host>:5432/commission_db` |
| `SPRING_DATASOURCE_USERNAME` | `commission-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `commission-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Same secret as auth-service |
| `INTERNAL_SERVICE_SECRET` | `internal-service-secret` | Same as auth; JWT live enabled checks |
| `AUTH_ACCOUNT_STATUS_URL` | — | Auth internal account-status URL (service hostname, not gateway) |
| `APP_SWAGGER_ENABLED` | — | Default **off**; leave unset/`false` in Azure |
| `GMAIL_USERNAME` | `gmail-username` | `noreply.sandrasart@gmail.com` |
| `GMAIL_APP_PASSWORD` | `gmail-app-password` | 16-char Gmail App Password |
| `APP_ADMIN_EMAIL` | `admin-notification-email` | Sandra's email for new commission alerts |
| `EMAIL_ENABLED` | — | **`true` in prod** (maps to `app.email.enabled`). Never `false` in Azure |
| `AZURE_STORAGE_ENABLED` | — | **`true` in prod** for reference photo uploads |
| `AZURE_STORAGE_ACCOUNT_NAME` | `blob-account-name` | Same storage account as artwork-service |
| `AZURE_STORAGE_ACCOUNT_KEY` | `blob-account-key` | Same key as artwork-service |
| `STRIPE_SECRET_KEY` | `stripe-secret-key` | **Required in prod** for commission checkout |
| `APP_PAYMENTS_ALLOW_STUB` | — | **Must be unset/`false` in prod** |
| `STRIPE_SUCCESS_URL` / `STRIPE_CANCEL_URL` / `STRIPE_WEBHOOK_SECRET` | — | Same pattern as artwork-service |
| `FRONTEND_BASE_URL` | — | Public site URL (guest track/pay links in emails) |

---

## order-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `order-db-url` | `jdbc:postgresql://<host>:5432/order_db` |
| `SPRING_DATASOURCE_USERNAME` | `order-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `order-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Same secret as auth-service |
| `INTERNAL_SERVICE_SECRET` | `internal-service-secret` | Validates artwork `POST /orders/internal` |
| `AUTH_ACCOUNT_STATUS_URL` | — | Auth internal account-status URL (service hostname, not gateway) |
| `APP_SWAGGER_ENABLED` | — | Default **off**; leave unset/`false` in Azure |
| `GMAIL_USERNAME` | `gmail-username` | `noreply.sandrasart@gmail.com` |
| `GMAIL_APP_PASSWORD` | `gmail-app-password` | 16-char Gmail App Password |
| `EMAIL_ENABLED` | — | `true` in prod (maps to `app.email.enabled`) |
| `FRONTEND_BASE_URL` | — | Public site URL (guest track links in order confirmation/status emails) |

---

## frontend (App Service)

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_API_URL` | **Build-time only** (Next.js inlines it during `npm run build`). Use **`/api/v1`** (same-origin BFF). Not the absolute gateway URL. |
| `INTERNAL_API_URL` | **Runtime App Setting** on the frontend App Service (and build env for standalone). Absolute gateway `…/api/v1` for RSC + BFF proxy. Dev/staging/prod gateway hostnames match prior `PROD_GATEWAY_API_URL` / staging vars. |
| `NEXT_PUBLIC_SITE_URL` | **Build-time only** — absolute site URL for SEO (`sitemap.xml`, `robots.txt`). Distinct from backend `FRONTEND_BASE_URL` (email links). Optional on prod via **`vars.PROD_SITE_URL`**. |
| `JWT_SECRET` | **Runtime** — same `jwt-secret` Key Vault value as auth-service. Edge middleware verifies the HttpOnly cookie HS256 signature for `/account` and `/admin` gates. |
| `AUTH_SERVICE_URL` | Runtime — auth App Service URL for homepage Instagram token lookup |
| `INTERNAL_SERVICE_SECRET` | Runtime — same as auth; required for `GET /auth/internal/instagram-settings` |

### GitHub Actions variables (frontend CD)

| Variable | Used when | Purpose |
|---|---|---|
| `PROD_GATEWAY_API_URL` | **Required** on `main` | Prod gateway `…/api/v1` baked into the prod frontend build |
| `PROD_SITE_URL` | Optional on `main` | Public prod site origin for sitemap/robots |

Do not rely on Azure App Settings for `NEXT_PUBLIC_*`. Changing them after deploy has no effect until the next Actions build.

---

## Azure Key Vault Setup

Two patterns are used. Do not confuse them.

### A. Studio secrets (written by auth-service at runtime)

Desk **Studio settings** rotates these via auth-service `KeyVaultSecretStore` when `AZURE_KEY_VAULT_URI` is set:

| Secret name | Purpose |
|---|---|
| `openrouter-api-key` | OpenRouter key for desk AI assist |
| `instagram-access-token` | Instagram Graph token for the homepage feed |

Auth App Service needs Managed Identity with **get and set** on those secrets (Secrets User alone is not enough to save from Studio).

Locally, leave `AZURE_KEY_VAULT_URI` blank to skip vault (Studio soft-fails). Optional local vault access uses `az login` + RBAC. Do not put OpenRouter or Instagram tokens in root `.env` for Azure.

### B. App Setting Key Vault references (JWT, DB, Blob, Gmail, Stripe, upstreams)

Store secret **names** (not values) in Key Vault. Reference them from each App Service Configuration with `@Microsoft.KeyVault(SecretUri=...)`.

Typical names (see tables above for the full map):

| Secret | Used by |
|---|---|
| `jwt-secret` | auth, artwork, commission, order, frontend (Edge middleware) |
| `internal-service-secret` | auth, artwork, commission, order, frontend |
| `*-db-url` / `*-db-username` / `*-db-password` | Per service (`artwork_db`, `commission_db`, `auth_db`, `order_db`) |
| `blob-account-name` / `blob-account-key` | artwork, commission |
| `gmail-username` / `gmail-app-password` | auth, commission, order (Gmail SMTP, not SendGrid) |
| `stripe-secret-key` / `stripe-webhook-secret` | artwork, commission |
| Gateway upstream URL secrets | api-gateway |

Steps:

1. Create or reuse Key Vault in the target resource group  
2. Add secrets using the names in the tables above  
3. Enable managed identity on each App Service (six deployables: frontend, gateway, artwork, commission, auth, order)  
4. Grant read (and write for auth Studio) as required  
5. Wire App Setting references for non-Studio secrets  

Local development still uses repo-root `.env` / `apps/frontend/.env.local` only. It does not require Key Vault.

See PROJ-258 and [deploy-handoff.md](deploy-handoff.md).

---

## Shared Secrets

The following secrets are shared across multiple services — store once in Key Vault:

| Secret | Used by |
|---|---|
| `jwt-secret` | auth-service, artwork-service, commission-service, order-service |
| `internal-service-secret` | auth-service, artwork-service, commission-service, order-service, frontend (Instagram token hop) |
| `gmail-username` | auth-service, commission-service, order-service |
| `gmail-app-password` | auth-service, commission-service, order-service |

---

*Document version: 1.5 · Last updated: 2026-08-05 · Auth email-change fan-out peer URLs · PROJ-254 / PROJ-317 checklist linked*
