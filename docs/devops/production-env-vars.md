# Production Environment Variables Reference

**Project:** Sandra's Art  
**Last updated:** 2026-07-19  
**Author:** Shiyun Li  

> ⚠️ Never commit secret values to git. All secrets go in Azure Key Vault in production.
> Local development uses `.env` at repo root (see `.env.example`).

---

## api-gateway (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `ARTWORK_SERVICE_URL` | `gateway-artwork-service-url` | Internal App Service URL |
| `COMMISSION_SERVICE_URL` | `gateway-commission-service-url` | Internal App Service URL |
| `AUTH_SERVICE_URL` | `gateway-auth-service-url` | Internal App Service URL |
| `ORDER_SERVICE_URL` | `gateway-order-service-url` | Internal App Service URL |
| `GATEWAY_CORS_ORIGIN_PATTERNS` | — | Comma-separated origin patterns. **Replaces** the property default entirely when set — include localhost patterns plus every Azure frontend origin (dev and staging). |

---

## auth-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `auth-db-url` | `jdbc:postgresql://<host>:5432/auth_db` |
| `SPRING_DATASOURCE_USERNAME` | `auth-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `auth-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Min 256-bit random string (maps to `app.jwt.secret`) |
| `APP_JWT_EXPIRATION_MS` | — | Optional; defaults to `86400000` (24h) via `app.jwt.expiration-ms` |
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
| `AZURE_STORAGE_ACCOUNT_NAME` | `blob-account-name` | `sandraartdevstorage` |
| `AZURE_STORAGE_ACCOUNT_KEY` | `blob-account-key` | From Azure Portal → Access keys |
| `AZURE_STORAGE_CONNECTION_STRING` | `blob-connection-string` | From Azure Portal → Access keys |
| `AZURE_STORAGE_ENABLED` | — | `true` in prod |
| `AZURE_CDN_ENDPOINT` | `cdn-endpoint` | CDN URL for image delivery |
| `PAYMENT_MODE` | — | `logging` (default stub), `stripe`, or `helcim` |
| `STRIPE_SECRET_KEY` | `stripe-secret-key` | Required only when `PAYMENT_MODE=stripe` |
| `STRIPE_SUCCESS_URL` | — | e.g. `https://<frontend>/account/orders` |
| `STRIPE_CANCEL_URL` | — | e.g. `https://<frontend>/shop` |
| `HELCIM_API_TOKEN` | `helcim-api-token` | From Helcim merchant account |
| `HELCIM_BASE_URL` | — | `https://api.helcim.com/v2` |

---

## commission-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `commission-db-url` | `jdbc:postgresql://<host>:5432/commission_db` |
| `SPRING_DATASOURCE_USERNAME` | `commission-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `commission-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Same secret as auth-service |
| `GMAIL_USERNAME` | `gmail-username` | `noreply.sandrasart@gmail.com` |
| `GMAIL_APP_PASSWORD` | `gmail-app-password` | 16-char Gmail App Password |
| `APP_ADMIN_EMAIL` | `admin-notification-email` | Sandra's email for new commission alerts |

---

## order-service (App Service)

| Variable | Key Vault Secret Name | Example / Notes |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `order-db-url` | `jdbc:postgresql://<host>:5432/order_db` |
| `SPRING_DATASOURCE_USERNAME` | `order-db-username` | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | `order-db-password` | PostgreSQL password |
| `JWT_SECRET` | `jwt-secret` | Same secret as auth-service |

---

## frontend (App Service)

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_API_URL` | **Build-time only** (Next.js inlines it during `npm run build`). Not read from Azure App Settings at runtime. Set in GitHub Actions: dev gateway for `sandras-art-dev-frontend`, staging gateway for `sandras-art-staging-frontend` (`vars.STAGING_GATEWAY_API_URL` optional override). |

---

## Azure Key Vault Setup

1. Create Key Vault in `sandras-art-dev-rg` resource group
2. Add secrets using the names in the tables above
3. Enable managed identity on each App Service
4. Grant each App Service `Key Vault Secrets User` role
5. Reference secrets in App Service Configuration using `@Microsoft.KeyVault(SecretUri=...)`

See PROJ-258 for implementation details.

---

## Shared Secrets

The following secrets are shared across multiple services — store once in Key Vault:

| Secret | Used by |
|---|---|
| `jwt-secret` | auth-service, artwork-service, commission-service, order-service |
| `gmail-username` | auth-service, commission-service |
| `gmail-app-password` | auth-service, commission-service |

---

*Document version: 1.0 · Last updated: 2026-07-19 · Author: Shiyun Li*
