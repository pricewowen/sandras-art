# Sprint 3 Deployment Verification



## PROJ-198 — Redeploy All Services

### Deployment Summary

| Detail | Value |
|---|---|
| Workflow | Deploy to Azure #18 |
| Status |  Success |
| Duration | 5m 11s |
| Triggered by | Push to develop branch |
| Commit | f5d2740 |
| Branch | develop |
| Timestamp | July 15, 2026 |

### Services Deployed

| Service | App Service Name | Status |
|---|---|---|
| Frontend | sandras-art-dev-frontend |  Deployed |
| API Gateway | sandras-art-dev-gateway |  Deployed |
| Artwork Service | sandras-art-dev-artwork | Deployed |
| Commission Service | sandras-art-dev-commission |  Deployed |
| Auth Service | sandras-art-dev-auth |  Deployed |

### Azure URLs

| Service | URL |
|---|---|
| Frontend | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net |
| API Gateway | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net |
| Artwork Service | https://sandras-art-dev-artwork-hwf2fpggehgwhmg7.canadacentral-01.azurewebsites.net |
| Commission Service | https://sandras-art-dev-commission-cmbwadasd2aqgbdh.canadacentral-01.azurewebsites.net |
| Auth Service | https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net |

### GitHub Actions Link

https://github.com/pricewowen/sandras-art/actions/workflows/azure-deploy.yml

---

## PROJ-199 — Verify Admin Flows

### Verification Environment

| Item | Value |
|---|---|
| Environment | Local development |
| Frontend URL | http://localhost:3000 |
| Gateway URL | http://localhost:8082/api/v1 |
| Database | Docker PostgreSQL (port 5433) |
| Date verified | July 16, 2026 |

### Admin Credentials Used

| Field | Value |
|---|---|
| Email | admin@sandrasart.ca |

> Password omitted from docs — use the auth-service Flyway seed value locally.

### Admin Flows Verified

#### Website Homepage
-  Sandra Armstrong website loads at http://localhost:3000
-  Navigation works (Home, Portfolio, Shop, Commission, About, Contact)
-  Footer shows Sandra's contact details

#### Commission Inbox
-  Commission requests visible
-  Sample commissions showing (John Doe, Sarah Lee)
-  Commission status visible (Pending)

#### Admin Login
-  Sign in page accessible at http://localhost:3000/sign-in
-  Login with seeded admin `admin@sandrasart.ca` (password from Flyway seeds)

#### API Health Checks
-  Gateway actuator: http://localhost:8082/actuator/health — status UP
-  Artworks API: http://localhost:8082/api/v1/artworks — returning 14+ artworks
-  Commission inbox: showing John Doe, Sarah Lee requests

### Known Limitations

> **Sprint 3 (at verification):** Azure services returned 504 Gateway Timeout
> because Azure PostgreSQL was not yet configured. Admin flows were verified
> successfully on local development.
>
> **Mid–Sprint 4 (2026-07-20):** Commission admin inbox is wired. Notifications
> default to Gmail SMTP (`GMAIL_*`). Stripe
> payment defaults to a stub when `STRIPE_SECRET_KEY` is unset. Order service
> runs locally on `:8084` (Azure App Service name `sandras-art-dev-order` in
> `azure-deploy.yml`). Prefer `/sign-in` with seeded admin email from Flyway.

---

## PROJ-197 — Summary

| Subtask | Status | Notes |
|---|---|---|
| PROJ-198 Redeploy services | Done | GitHub Actions #18 — all 5 services deployed |
| PROJ-199 Verify admin flows | Done locally | Azure verification pending PostgreSQL setup |

### Next Steps

- Set up Azure PostgreSQL for full Azure verification
- Re-verify admin flows on Azure after PostgreSQL is configured
- Update this document with Azure verification results

---

