# Azure Resource Plan — Sandra Armstrong

**Project:** Sandra Armstrong  
**Author:** Nikitha Kommidi  
**Version:** 2.0  
**Last updated:** 2026-08-03

As-built cloud plan for the microservices MVP. Live traffic uses **Azure App Service** (not AKS). Images are **direct Blob URLs only** (no CDN). Auth is JWT-based (see [`adr-auth.md`](../architecture/adr-auth.md)).

**Architecture reference:** [c4.svg](../architecture/c4.svg)  
**Deploy handoff:** [deploy-handoff.md](deploy-handoff.md) · **Env tables:** [env-production.md](env-production.md)

---

## Region

**Primary:** Canada Central — Calgary users and Canadian data residency (PIPEDA).

**Fallback:** Canada East, if required.

---

## Resource groups

| Environment | Resource group |
|-------------|----------------|
| Development | `sandras-art-dev-rg` |
| Staging | `sandras-art-staging-rg` |
| Production | `sandras-art-prod-rg` |

CD: push to `develop` → dev + staging App Services; push to `main` → prod. See [deploy-handoff.md](deploy-handoff.md).

---

## Naming convention

Resources follow `<project>-<environment>-<resource>`. Storage account names are alphanumeric only (Azure rule).

**Examples:** `sandras-art-prod-artwork`, `sandraartprodstorage`

---

## Live path (App Service)

Day-to-day production and class demos use **App Service JAR / Next standalone** deploy via `.github/workflows/azure-deploy.yml`.

### Frontend

- Azure App Service — Next.js (`sandras-art-*-frontend`)
- `NEXT_PUBLIC_API_URL` is **build-time** (GitHub Actions). App Settings alone cannot fix a wrong build.

### Backend — 5 Spring Boot deployables + gateway

| Service | App Service (prod) | Responsibility |
|---------|--------------------|----------------|
| API Gateway | `sandras-art-prod-gateway` | Public `/api/v1/*`, routing, CORS |
| Artwork Service | `sandras-art-prod-artwork` | Listings/works CRUD, Blob catalog images, Stripe checkout session helpers |
| Commission Service | `sandras-art-prod-commission` | Commission inbox; reference Blob uploads; Gmail SMTP |
| Auth Service | `sandras-art-prod-auth` | JWT login/register, users, password reset / email verify |
| Order Service | `sandras-art-prod-order` | Shop orders CRUD and status |

**Not separate deployables:** file uploads (inside artwork + commission + Blob), email (Gmail in auth/commission/order — **not** SendGrid).

### Database

- Azure Database for PostgreSQL Flexible Server per environment (prod: `sandras-art-prod-db`)
- **Four databases:** `artwork_db`, `commission_db`, `auth_db`, `order_db`
- Each service owns Flyway migrations; never edit old `V*.sql` — add a new version
- Automatic backups / PITR: [postgres-backup-restore.md](postgres-backup-restore.md)

### Storage

- Azure Blob Storage — containers `artworks` and `references` (code constants)
- Prod account: `sandraartprodstorage` · Dev: `sandraartdevstorage`
- Served as **direct Blob URLs** — see [image-delivery.md](image-delivery.md) and [blob-setup.md](blob-setup.md)

### Security

- Azure Key Vault (prod: `sandras-art-prod-kv`) — JWT, DB URLs, Blob keys, Gmail, Stripe, OpenRouter / Instagram as applicable
- Shared `JWT_SECRET` and `INTERNAL_SERVICE_SECRET` across peer services (see [env-production.md](env-production.md))

### DNS

- Default Azure hostnames until client domain arrives — [dns-setup.md](dns-setup.md)

---

## Assignment / alternate path (ACR)

- ACR: `sandrasartregistry` — proves container builds for the assignment
- Dockerfiles under `apps/*/Dockerfile`
- **Not** the live public path; do not treat AKS cutover as MVP required work

---

## Access model

Azure RBAC follows least privilege. Each teammate uses their own Azure account.

| Role | Assigned to |
|------|-------------|
| Owner | Project instructor / lead |
| Contributor | Team members (need portal read on prod for smoke checks) |
| Reader | Client (Sandra) — optional |

---

## Resource tags

| Tag | Value |
|-----|-------|
| `project` | `sandras-art` |
| `environment` | `dev` / `staging` / `prod` |
| `team` | JASON |
| `owner` | *(assigned per resource)* |

---

## Cost considerations

- Basic App Service Plans for development; production on B1/B2 as provisioned
- Cost alerts on the shared subscription
- Decommission unused env resources after project completion when appropriate

---

## Honest status notes (for tickets / demos)

| Topic | Status |
|-------|--------|
| Prod App Services + Postgres + Blob | Live and used for admin / go-live demos |
| Dev admin E2E | Redeploys succeeded; DB connectivity on long-lived **dev** was unreliable — treat **prod** as verified environment |
| Custom domain | Blocked on client/Erin DNS — procedure in [dns-setup.md](dns-setup.md) |
| CDN | Explicitly **out of scope** for this capstone |

---

## Related documents

- [blob-setup.md](blob-setup.md) · [image-delivery.md](image-delivery.md)
- [environment-urls.md](environment-urls.md) · [health-monitoring.md](health-monitoring.md)
- [deploy-handoff.md](deploy-handoff.md) · [env-production-checklist.md](env-production-checklist.md)
