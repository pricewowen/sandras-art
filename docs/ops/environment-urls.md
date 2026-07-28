# Environment URLs — Sandra Armstrong Dev Environment



## Overview

This document lists all service URLs for the Sandra Armstrong dev environment hosted on Azure App Services in the `sandras-art-dev-rg` resource group, Canada Central region.

---

## Dev Environment URLs

### Frontend

| Service | URL |
|---|---|
| Frontend (Public) | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net |
| Admin Panel | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net/admin |
| Sign-in | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net/sign-in |

> Prefer `/sign-in` for admin login. `/admin/login` redirects to `/sign-in`.

### Backend Services

| Service | URL | Port |
|---|---|---|
| API Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net | 8082 |
| Artwork Service | https://sandras-art-dev-artwork-hwf2fpggehgwhmg7.canadacentral-01.azurewebsites.net | 8080 |
| Commission Service | https://sandras-art-dev-commission-cmbwadasd2aqgbdh.canadacentral-01.azurewebsites.net | 8081 |
| Auth Service | https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net | 8083 |
| Order Service | App Service name `sandras-art-dev-order` (see `azure-deploy.yml`); full Azure hostname not listed here yet | 8084 |

### Health Check Endpoints (via Gateway)

| Service | Health URL |
|---|---|
| Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/health |
| Artwork | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/artworks |
| Commission | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/commissions |
| Auth | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/auth |

### Storage

| Resource | URL |
|---|---|
| Blob Storage | https://sandraartdevstorage.blob.core.windows.net |
| Artworks Container | https://sandraartdevstorage.blob.core.windows.net/artworks |

---

## Admin Credentials (Dev Only)

| Field | Value |
|---|---|
| Email | admin@sandrasart.ca |

> Dev-only seeded account. Password is in auth-service Flyway seeds only — not documented in markdown. Never use seed credentials in production.

---

## Local Development URLs

| Service | Local URL |
|---|---|
| Frontend | http://localhost:3000 |
| Sign-in | http://localhost:3000/sign-in |
| API Gateway | http://localhost:8082 |
| Artwork Service | http://localhost:8080 |
| Commission Service | http://localhost:8081 |
| Auth Service | http://localhost:8083 |
| Order Service | http://localhost:8084 |
| PostgreSQL | localhost:5433 |
| pgAdmin | http://localhost:5050 |

---

## Azure Resources

| Resource | Name | Region |
|---|---|---|
| Resource Group | sandras-art-dev-rg | Canada Central |
| Storage Account | sandraartdevstorage | Canada Central |
| App Service Plan | ASP-sandrasartdevrg-bcb0 | Canada Central (B1) |

---

## Staging and Prod

Staging App Services follow the same six-service pattern under `sandras-art-staging-rg` (`sandras-art-staging-{frontend,gateway,artwork,commission,auth,order}`). Prod uses `sandras-art-prod-*` under `sandras-art-prod-rg`. Full Azure hostnames for staging/prod should be filled in here when cloud shares them; deploy names and secrets are listed in [deploy-handoff.md](deploy-handoff.md).

---

## Related Documents

- [env-local.md](env-local.md)
- [env-production.md](env-production.md)
- [azure-resources.md](azure-resources.md)
- [deploy-handoff.md](deploy-handoff.md)

---

*Stored in `docs/ops/` per PROJ-203 acceptance criteria.*
