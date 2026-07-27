# Azure Resource Plan — Sandra Armstrong

**Project:** Sandra Armstrong  
**Author:** Nikitha Kommidi  
**Version:** 1.2  
**Last updated:** 2026-07-20

This plan aligns cloud infrastructure with the microservices architecture and MVP API contract. The system uses **five Spring Boot deployables** (API gateway + four domain services), a Next.js frontend, **four PostgreSQL databases**, and Azure Blob Storage embedded in artwork-service. Authentication is JWT-based (see [`adr-auth.md`](../architecture/adr-auth.md)).

**Architecture reference:** [sandra-art-c4-microservices-v3.svg](../architecture/sandra-art-c4-microservices-v3.svg)

---

## Region

**Primary:** Canada Central — lowest latency for Calgary-based users and Canadian data residency (PIPEDA).

**Fallback:** Canada East, if required.

---

## Resource groups

One resource group per environment for full isolation between development and production.

| Environment | Resource group name |
|-------------|---------------------|
| Development | `sandras-art-dev-rg` |
| Staging | `sandras-art-staging-rg` |
| Production | `sandras-art-prod-rg` |

---

## Naming convention

All resources follow `<project>-<environment>-<resource>` for clarity in the Azure Portal. Storage account names use alphanumeric characters only, as required by Azure.

**Example:** `sandras-art-prod-artwork-svc`

---

## Resources

### Frontend

- Azure App Service or Static Web App hosting the Next.js frontend

### Backend — 5 Spring Boot deployables

| Service | Responsibility |
|---------|----------------|
| API Gateway | Single public entry (`/api/v1/*`), routes to internal services, CORS |
| Artwork Service | Artwork listings, admin CRUD, Azure Blob image URLs |
| Commission Service | Commission requests; Gmail SMTP notifications |
| Auth Service | JWT login/register, admin + customer users, password reset email |
| Order Service | Shop orders CRUD and status (`order_db`; local `:8084`; Azure App Service `sandras-art-dev-order`) |

**Not separate deployables:** file uploads (artwork-service + Blob), commission emails (commission-service notification adapter). Payments use a logging stub when `STRIPE_SECRET_KEY` is unset; set the key to enable Stripe Checkout.

### Database

- Azure Database for PostgreSQL Flexible Server with **four databases**: `artwork_db`, `commission_db`, `auth_db`, `order_db`
- Each service owns its Flyway migrations and connection string

### Storage

- Azure Blob Storage — `artworks` container; URLs stored in `artwork_images`; served as **direct Blob URLs** (no CDN — see [image-delivery.md](image-delivery.md))

### Security

- Azure Key Vault — `JWT_SECRET`, per-service database connection strings, Blob credentials, Gmail SMTP credentials

---

## Access model

Azure RBAC follows least privilege. Each team member uses their own Azure account.

| Role | Assigned to |
|------|-------------|
| Owner | Project instructor / lead |
| Contributor | All 5 team members |
| Reader | Client (Sandra) — optional |

---

## Resource tags

| Tag | Value |
|-----|-------|
| `project` | `sandras-art` |
| `environment` | `dev` / `staging` / `prod` |
| `team` | JASON  |
| `owner` | *(assigned per resource)* |

---

## Cost considerations

- Basic App Service Plans for development and staging
- Cost alerts configured to monitor spending
- Development and staging resources decommissioned after project completion

## Related Documents

- [Image Storage Plan](image-storage-plan.md)
