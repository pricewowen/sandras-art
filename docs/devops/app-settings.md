# Azure App Service Settings — Dev Environment


## Overview

This document lists all environment variables configured in each Azure App Service for the dev environment. Secret values are not included — they are stored securely and managed per service.

---

### API Gateway (`sandras-art-dev-gateway`)

| Variable | Description |
|---|---|
| `ARTWORK_SERVICE_URL` | URL of artwork-service App Service |
| `COMMISSION_SERVICE_URL` | URL of commission-service App Service |
| `AUTH_SERVICE_URL` | URL of auth-service App Service |
| `ORDER_SERVICE_URL` | URL of order-service App Service |
| `GATEWAY_CORS_ORIGIN_PATTERNS` | Optional; replaces CORS origin defaults when set |

> The gateway routes only — it does **not** validate JWTs and does **not** need `JWT_SECRET`.

---

### Artwork Service (`sandras-art-dev-artwork`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for artwork_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |
| `AZURE_STORAGE_ENABLED` | `true` to use real Blob uploads |
| `AZURE_STORAGE_ACCOUNT_NAME` | Azure Blob Storage account name |
| `AZURE_STORAGE_ACCOUNT_KEY` | Blob Storage access key |
| `STRIPE_SECRET_KEY` | Required for live checkout |
| `APP_PAYMENTS_ALLOW_STUB` | Leave unset/`false` in Azure. Local-only stub opt-in |

> Blob container name `artworks` is a **code constant** — not an App Setting. There is no `AZURE_STORAGE_CONTAINER_NAME`, `AZURE_STORAGE_CONNECTION_STRING`, or CDN App Setting. Images use **direct Blob URLs only** — do not add Azure CDN. See [image-delivery.md](image-delivery.md).

---

### Commission Service (`sandras-art-dev-commission`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for commission_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |
| `AZURE_STORAGE_ENABLED` | `true` to use real Blob uploads (reference photos) |
| `AZURE_STORAGE_ACCOUNT_NAME` | Azure Blob Storage account name |
| `AZURE_STORAGE_ACCOUNT_KEY` | Blob Storage access key |
| `STRIPE_SECRET_KEY` | Required for live commission checkout |
| `APP_PAYMENTS_ALLOW_STUB` | Leave unset/`false` in Azure |
| `GMAIL_USERNAME` / `GMAIL_APP_PASSWORD` | Gmail SMTP |
| `EMAIL_ENABLED` | `true` in Azure (never stub mail in prod) |
| `APP_ADMIN_EMAIL` | Studio inbox for new commission alerts |
| `FRONTEND_BASE_URL` | Public site URL for email links |

> Blob container name `references` is a **code constant** — not an App Setting. Do not add CDN.

---

### Auth Service (`sandras-art-dev-auth`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for auth_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token signing |
| `GMAIL_USERNAME` / `GMAIL_APP_PASSWORD` | Gmail SMTP |
| `FRONTEND_BASE_URL` | Public site URL for password-reset links |

---

### Order Service (`sandras-art-dev-order`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for order_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |
| `GMAIL_USERNAME` / `GMAIL_APP_PASSWORD` | Gmail SMTP |
| `FRONTEND_BASE_URL` | Public site URL for guest track links in emails |

---

### Frontend (`sandras-art-dev-frontend`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | API Gateway public URL (build-time) |
| `NEXT_PUBLIC_SITE_URL` | Optional absolute site URL for SEO sitemap/robots (build-time) |
| `AUTH_SERVICE_URL` | Runtime — auth App Service for Instagram token lookup |
| `INTERNAL_SERVICE_SECRET` | Runtime — shared secret for internal Instagram settings |

---

## Notes

- Secret values are not stored in this document
- All JWT secrets must match across auth, artwork, commission, and order services (not the gateway)
- Blob Storage key available from Azure Portal

---

## Related Documents

- [azure-resource-plan.md](azure-resource-plan.md)
- [dev-env-vars.md](dev-env-vars.md)
- [blob-connection.md](blob-connection.md)

---

*Stored in `docs/devops/` per PROJ-80 acceptance criteria.*
