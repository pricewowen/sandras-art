# Environment URLs — Sandra Armstrong

**Last updated:** 2026-08-03  
**Owner:** Cloud / DevOps (Nikitha)

Public browser and frontend call the **API gateway** only (`…/api/v1`). Domain services are reached through the gateway (or peer-to-peer on internal hostnames for `/internal` paths — those are denied on the gateway on purpose).

---

## Production (`sandras-art-prod-rg`)

### Frontend

| Service | URL |
|---|---|
| Frontend (public) | https://sandras-art-prod-frontend-f2fpadbqdahbd0e9.canadacentral-01.azurewebsites.net |
| Admin | …/admin |
| Sign-in | …/sign-in |

### Gateway (public API)

| Service | URL |
|---|---|
| API Gateway | https://sandras-art-prod-gateway-csepf3dcbfh5e4au.canadacentral-01.azurewebsites.net |
| API base | https://sandras-art-prod-gateway-csepf3dcbfh5e4au.canadacentral-01.azurewebsites.net/api/v1 |
| Health | …/api/v1/health |

### App Services (internal — not for public browser calls)

| Role | App Service name |
|---|---|
| Auth | `sandras-art-prod-auth` |
| Artwork | `sandras-art-prod-artwork` |
| Commission | `sandras-art-prod-commission` |
| Order | `sandras-art-prod-order` |

### Data / storage

| Resource | Name / URL |
|---|---|
| Postgres Flexible Server | `sandras-art-prod-db.postgres.database.azure.com` |
| Databases | `auth_db`, `artwork_db`, `commission_db`, `order_db` |
| Blob account | `sandraartprodstorage` |
| Containers | `artworks`, `references` |

Custom domain: not bound yet — see [dns-setup.md](dns-setup.md).

---

## Development (`sandras-art-dev-rg`)

### Frontend

| Service | URL |
|---|---|
| Frontend (public) | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net |
| Admin | …/admin |
| Sign-in | …/sign-in |

> Prefer `/sign-in` for admin login. `/admin/login` redirects to `/sign-in`.

### Backend

| Service | URL | Port (local parity) |
|---|---|---|
| API Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net | 8082 |
| Artwork | https://sandras-art-dev-artwork-hwf2fpggehgwhmg7.canadacentral-01.azurewebsites.net | 8080 |
| Commission | https://sandras-art-dev-commission-cmbwadasd2aqgbdh.canadacentral-01.azurewebsites.net | 8081 |
| Auth | https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net | 8083 |
| Order | App Service `sandras-art-dev-order` (hostname from Portal / `azure-deploy.yml`) | 8084 |

### Health checks (via gateway)

| Check | URL |
|---|---|
| Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1/health |
| Artwork list | …/api/v1/artworks |
| Commissions | …/api/v1/commissions (auth may be required) |

### Storage

| Resource | URL |
|---|---|
| Blob | https://sandraartdevstorage.blob.core.windows.net |
| Artworks container | https://sandraartdevstorage.blob.core.windows.net/artworks |

### Dev admin credentials

| Field | Value |
|---|---|
| Email | admin@sandrasart.ca |

> Dev-only seeded account. Password lives in auth-service Flyway seeds — not in markdown. Never use seed credentials in production.

### Azure resources (dev)

| Resource | Name | Region |
|---|---|---|
| Resource group | `sandras-art-dev-rg` | Canada Central |
| Storage account | `sandraartdevstorage` | Canada Central |

**Note:** Dev App Services were redeployed successfully many times; long-lived **database connectivity on dev** was flaky. Prefer **prod** for admin flow sign-off.

---

## Staging (`sandras-art-staging-rg`)

Same App Service naming pattern with `-staging-` instead of `-dev-` / `-prod-`. Deployed from `develop` alongside dev. Use Portal / workflow logs for current hostnames when needed.

---

## Local development

| Service | Local URL |
|---|---|
| Frontend | http://localhost:3000 |
| Sign-in | http://localhost:3000/sign-in |
| API Gateway | http://localhost:8082/api/v1 |
| Artwork | http://localhost:8080 |
| Commission | http://localhost:8081 |
| Auth | http://localhost:8083 |
| Order | http://localhost:8084 |
| PostgreSQL (Docker) | localhost:5433 |
| pgAdmin | http://localhost:5050 |

Start Postgres from repo root: `docker compose up -d postgres`.

---

## Related documents

- [env-local.md](env-local.md)
- [env-production.md](env-production.md)
- [azure-resources.md](azure-resources.md)
- [health-monitoring.md](health-monitoring.md)
