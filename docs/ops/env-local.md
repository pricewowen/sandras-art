# Dev Environment Variables and Secrets Pattern


## Overview

This document describes all environment variables required to run the Sandra Armstrong project locally and on Azure dev. It also outlines the secrets management pattern used to keep credentials secure.

All environment variables for local Spring + Docker are defined in `.env.example` at the repo root. Copy this file to `.env` locally and never commit `.env` to GitHub. Per-service `apps/<service>/.env.example` files document which keys each deployable needs (Azure mapping); local runtime still uses the **root** `.env` only. Frontend uses `apps/frontend/.env.example` → `.env.local`. Production first-deploy steps: [env-production-checklist.md](env-production-checklist.md).

---

## Environment Variables

### Database

| Variable | Local Value | Description |
|---|---|---|
| `POSTGRES_USER` | `sandra_admin` | PostgreSQL username |
| `POSTGRES_PASSWORD` | `localdev123` | PostgreSQL password (local only) |
| `POSTGRES_DB` | `postgres` | Default PostgreSQL database |
| `ARTWORK_DB_NAME` | `artwork_db` | Artwork service logical database |
| `COMMISSION_DB_NAME` | `commission_db` | Commission service logical database |
| `AUTH_DB_NAME` | `auth_db` | Auth service logical database |
| `ORDER_DB_NAME` | `order_db` | Order service logical database |

### Authentication

| Variable | Local Value | Description |
|---|---|---|
| `JWT_SECRET` | *(long random string)* | Secret key for signing JWT tokens — minimum 256 bits. Same value must be in `apps/frontend/.env.local` so Edge middleware can verify the HttpOnly cookie. |

>  Never use a short or guessable JWT secret in production. Store in Azure Key Vault.

### Azure Blob Storage

| Variable | Local Value | Description |
|---|---|---|
| `AZURE_STORAGE_ENABLED` | `true` / `false` | Enable real Azure uploads (`false` uses no-op that refuses uploads) |
| `AZURE_STORAGE_ACCOUNT_NAME` | `sandraartdevstorage` | Azure storage account name |
| `AZURE_STORAGE_ACCOUNT_KEY` | *(from Azure Portal)* | Storage account access key (**secret**) |

Services build the Blob client from **account name + account key**. There is no `AZURE_STORAGE_CONNECTION_STRING`, `AZURE_STORAGE_CONTAINER_NAME`, or CDN env var — container names are fixed in code as `artworks` (catalog) and `references` (commission photos). **Do not add Azure CDN.** See [image-delivery.md](image-delivery.md).

> Get Azure keys from: `portal.azure.com → sandraartdevstorage → Security + networking → Access keys`

### API Gateway Upstream URLs

| Variable | Local Value | Description |
|---|---|---|
| `ARTWORK_SERVICE_URL` | `http://localhost:8080` | Artwork service URL |
| `COMMISSION_SERVICE_URL` | `http://localhost:8081` | Commission service URL |
| `AUTH_SERVICE_URL` | `http://localhost:8083` | Auth service URL |
| `ORDER_SERVICE_URL` | `http://localhost:8084` | Order service URL |
| `GATEWAY_CORS_ORIGIN_PATTERNS` | *(optional)* | Comma-separated CORS origin patterns. **Replaces** the property default when set — include localhost and every Azure frontend origin you need. |

### Notifications (Gmail SMTP)

| Variable | Local Value | Description |
|---|---|---|
| `GMAIL_USERNAME` | `noreply.sandrasart@gmail.com` | Gmail SMTP username |
| `GMAIL_APP_PASSWORD` | *(App Password — secret)* | Gmail App Password (**secret**) |
| `EMAIL_ENABLED` | `true` (default) | Auth, commission, and order services: set `false` to skip sending real mail locally (each service logs an `[EMAIL STUB]` line instead) |
| `APP_ADMIN_EMAIL` | `hello@sandraarmstrong.com` (default) | Commission-service: studio inbox for new-request alerts (not the SMTP From username) |
| `FRONTEND_BASE_URL` | `http://localhost:3000` | **Backend only** (auth, commission, order): public site URL used in email links (password reset, guest track/pay, contact page) |

> Email is Gmail-only (auth + commission + order). There is no SendGrid path and no `NOTIFICATION_MODE` switch.

### Frontend

| Variable | Local Value | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `/api/v1` | Same-origin BFF path for browser `apiFetch` (absolute gateway URLs are ignored client-side) |
| `INTERNAL_API_URL` | `http://localhost:8082/api/v1` | **Server-only** gateway URL for RSC seeds and `/api/v1` + `/api/auth/*` Route Handlers |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` (optional) | **Frontend only**: absolute site URL for SEO (`sitemap.xml`, `robots.txt`, JSON-LD). Defaults to `https://sandraarmstrong.com` when unset |
| `AUTH_SERVICE_URL` | `http://localhost:8083` | **Server-only** auth base for homepage Instagram token hop |
| `INTERNAL_SERVICE_SECRET` | (match root `.env`) | Shared secret for the Instagram token hop |

> Frontend `.env.example` is at `apps/frontend/.env.example`.
>
> **HttpOnly JWT BFF:** Login/logout/verify/email-confirm set an HttpOnly `jwt` cookie via Next Route Handlers. The catch-all `/api/v1/[...path]` proxy attaches `Authorization: Bearer` to the gateway. Do not put the JWT in `document.cookie`.
>
> **Site URL vs email base URL:** `NEXT_PUBLIC_SITE_URL` is Next.js (build-time). `FRONTEND_BASE_URL` is Spring (email link host). They often share the same value locally (`http://localhost:3000`) but are separate env vars — there is no shared `SITE_URL`.

### pgAdmin (Local Only)

| Variable | Local Value | Description |
|---|---|---|
| `PGADMIN_DEFAULT_EMAIL` | `admin@local.dev` | pgAdmin login email |
| `PGADMIN_DEFAULT_PASSWORD` | `localdev123` | pgAdmin login password |

---

## Service Ports

| Service | Port |
|---|---|
| Frontend (Next.js) | 3000 |
| API Gateway | 8082 |
| Artwork Service | 8080 |
| Commission Service | 8081 |
| Auth Service | 8083 |
| Order Service | 8084 |
| PostgreSQL | 5433 (host) / 5432 (container) |
| pgAdmin | 5050 |

---

## Azure Key Vault Pattern

In production and Azure dev, secrets are never stored in environment files or committed to GitHub. All sensitive values are stored in **Azure Key Vault** (`sandras-art-dev-kv`).

### Secrets Stored in Key Vault

| Secret Name | Description |
|---|---|
| `JWT-SECRET` | JWT signing secret |
| `INTERNAL-SERVICE-SECRET` | Shared secret for internal service calls |
| `POSTGRES-PASSWORD` | PostgreSQL password |
| `AZURE-STORAGE-ACCOUNT-KEY` | Blob Storage access key |
| `GMAIL-APP-PASSWORD` | Gmail SMTP App Password (default notifications) |

### How It Works

Azure App Service reads secrets directly from Key Vault using managed identity — no credentials in code or config files.

---

## Security Rules

-  `.env` is in `.gitignore` — never committed
-  `.env.example` has no real values — safe to commit
-  All production secrets in Azure Key Vault
-  Never hardcode secrets in code
-  Never share secrets over chat or email
-  Never commit `.env` to GitHub

---

## Additional / Sprint 4 vars

| Variable | Local Value | Description |
|---|---|---|
| `GATEWAY_CORS_ORIGIN_PATTERNS` | *(optional)* | Replaces gateway CORS defaults when set — include every needed origin |
| `STRIPE_SECRET_KEY` | *(optional)* | When set, enables real Stripe Checkout |
| `APP_PAYMENTS_ALLOW_STUB` | `true` (local/CI) | Required when `STRIPE_SECRET_KEY` is blank so services use `LoggingPaymentAdapter`. Leave unset/`false` in Azure |
| `STRIPE_SUCCESS_URL` | `http://localhost:3000/checkout/success` | Return URL after Stripe Checkout |
| `STRIPE_CANCEL_URL` | `http://localhost:3000/checkout/cancel` | Return URL if Checkout is cancelled |
| `STRIPE_WEBHOOK_SECRET` | *(optional)* | Stripe webhook signing secret (`whsec_…`) for artwork-service |
| `INTERNAL_SERVICE_SECRET` | *(required for live webhook→order and JWT enabled checks)* | Shared secret: artwork → order `POST /orders/internal`; order/commission/artwork → auth `GET /auth/internal/account-status` and `/auth/internal/ai-settings`; Next → auth `/auth/internal/instagram-settings` |
| `AUTH_ACCOUNT_STATUS_URL` | `http://localhost:8083/api/v1/auth/internal/account-status` | Live JWT enabled check URL (order, commission, artwork) |
| `AZURE_KEY_VAULT_URI` | *(optional locally)* | Key Vault URL for Studio AI/Instagram. Azure: required. Local: optional if you set the env fallbacks below |
| `OPENROUTER_API_KEY` | *(optional, local only)* | Fallback OpenRouter key when Key Vault is blank or missing `openrouter-api-key`. **Do not set in Azure** |
| `INSTAGRAM_ACCESS_TOKEN` | *(optional, local only)* | Fallback Instagram token when Key Vault is blank or missing `instagram-access-token`. **Do not set in Azure** |
| `AI_OPENROUTER_MODEL` | `openai/gpt-4o-mini` (default) | OpenRouter model id used by `libs/common-ai` |
| `APP_SWAGGER_ENABLED` | unset/`false` (default **off**) | Gates Springdoc UI and `/api-docs` on all services — set `true` locally to enable |

---

## Azure Dev Environment URLs

| Service | Azure URL |
|---|---|
| Frontend | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net |
| API Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net |
| Artwork Service | https://sandras-art-dev-artwork-hwf2fpggehgwhmg7.canadacentral-01.azurewebsites.net |
| Commission Service | https://sandras-art-dev-commission-cmbwadasd2aqgbdh.canadacentral-01.azurewebsites.net |
| Auth Service | https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net |
| Order Service | App Service `sandras-art-dev-order` (local `:8084`; full Azure hostname TBD) |

## Related Documents

- [azure-resources.md](azure-resources.md)
- [blob-setup.md](blob-setup.md)
- [env-production.md](env-production.md)
- [env-production-checklist.md](env-production-checklist.md)

---
