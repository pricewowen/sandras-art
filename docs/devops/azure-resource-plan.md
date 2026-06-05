# Azure Resource Plan — Sandra's Art

**Project:** Sandra's Art  
**Author:** Nikitha Kommidi  
**Version:** 1.0  
**Last updated:** 2026-05-28

This plan aligns cloud infrastructure with the C4 microservices architecture and MVP API contract. The system uses five Spring Boot services, a Next.js frontend, PostgreSQL, and Azure Blob Storage. Authentication is JWT-based (see [`adr-auth.md`](../architecture/adr-auth.md)).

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

Based on the C4 microservices diagram, each resource group will contain the following.

### Frontend

- Azure App Service or Static Web App hosting the Next.js frontend

### Backend — 5 Spring Boot microservices

| Service | Responsibility |
|---------|----------------|
| Artwork Service | Artwork listings via `GET`/`POST /api/v1/artworks` |
| Commission Service | Commission requests via `POST`/`GET /api/v1/commissions` |
| Auth Service | Admin login and JWT tokens (24-hour expiry) |
| File Storage Service | Image uploads to Azure Blob Storage |
| Notification Service | Commission alert emails to Sandra via SendGrid |

### Database

- Azure Database for PostgreSQL — artworks and commissions tables per MVP API contract

### Storage

- Azure Blob Storage — `artwork-images` container; image URLs served to the frontend via CDN

### Security

- Azure Key Vault — stores `JWT_SECRET`, database connection string, and SendGrid API key. No credentials in codebase or version control.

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

All resources are tagged for cost tracking and environment filtering.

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
- Development and staging resources decommissioned after project completion to avoid unnecessary charges

## Related Documents
- [Image Storage Plan](image-storage-plan.md)