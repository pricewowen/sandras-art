# Implementation status

**Last aligned:** 2026-07-16 — update this file when wiring ships.

Use this before saying a feature "works end-to-end."

## Frontend (`apps/frontend`)

| Feature | UI | API helper | Wired to backend |
|---------|----|------------|------------------|
| Home, about, contact | Done | — | N/A (static content) |
| Home Available Now strip | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Portfolio gallery (`/portfolio`) | Done | `getArtworks()` | **Yes** — via gateway + `lib/mappers/artwork.ts` |
| Shop gallery (`/shop`) | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Artwork detail (`/portfolio/[id]`, `/shop/[id]`) | Done | `getArtworkById()` | **Yes** |
| Commission form | Done | `submitCommission()` | **Yes** — `POST /commissions` (+ reference image upload) |
| Sign-in (`/sign-in`) | Done | `login()` | **Yes** — shared admin + customer; JWT `role` → admin `/admin/commissions`, customer `/account` |
| Customer account (`/account`) | Placeholder | — | **Partial** — layout guard; reviews/history Sprint 5 |
| Admin commissions list | Done | `getCommissions()` | **Yes** — JWT; unwraps paginated `items`; protected by `/admin` layout |
| Admin commission detail | Done | `getCommissionById()` / reply / status | **Yes** — reply + Accept/Reject |
| Admin shop / portfolio lists | Done | `getArtworks()` | **Yes** — `/admin/shop`, `/admin/portfolio` |
| Admin artwork add / edit | Done | `createArtwork()` / `updateArtwork()` | **Yes** — multipart → gateway → Azure Blob; sticky Save changes |
| Theme toggle | Done | — | N/A |
| Instagram feed, category cards | Done | — | Static/mock data |

**Remaining frontend work:**

1. Admin artwork delete UI (API already supports `DELETE /artworks/:id`)
2. Admin dashboard polish (Sprint 3 — PROJ-140)

**Auth:** Single **`/sign-in`** for admin and customer (header Sign in link). Login response and JWT include `role` (`ADMIN` | `CUSTOMER`). Post-login: admin → `/admin/commissions`, customer → `/account`. `/admin/*` requires admin role; `/account` requires customer role. Legacy `/admin/login` redirects to `/sign-in`.

**Artwork CMS notes:** Create/update require JWT. Image uploads need Azure Blob enabled on artwork-service (`azure.storage.enabled=true`); metadata-only saves without new files still work when storage is off. New files on edit **replace all** existing images.

## Backend APIs

| Endpoint | Status |
|----------|--------|
| `GET /artworks`, `GET /artworks/:id` | Implemented |
| `POST/PUT/DELETE /artworks` | Implemented (multipart + Blob upload) |
| `POST /commissions` | Implemented |
| `POST /commissions/:id/images` | Implemented (multipart reference upload) |
| `GET /commissions` | Implemented (JWT, paginated) |
| `GET /commissions/:id` | Implemented (JWT) |
| `POST /commissions/:id/reply` | Implemented (JWT) |
| `PATCH /commissions/:id/status` | Implemented (JWT) |
| `POST /auth/login` | Implemented |
| Commission email (SendGrid) | Stub — logging adapter only |
| Customer auth routes in contract | Out of MVP scope |

## Infrastructure

| Item | Status |
|------|--------|
| Local Postgres (3 DBs) | Works via `docker compose` + `01-create-databases.sql` |
| IntelliJ `.run/` configs | Committed; no Docker in IDE |
| CI (`backend-ci.yml`, `frontend-ci.yml`) | Build on PR |
| CD (`azure-deploy.yml`) | Deploys 5 App Services on push to `develop` |
| Azure dev environment | In progress — see README Project Links |
| `infra/` IaC | Placeholder (no Bicep/Terraform yet) |

## Docs vs code

- **Contract** [`docs/api/mvp-api-contract.md`](../docs/api/mvp-api-contract.md) — keep in sync with controllers when endpoints change.
- **Frontend-structure** doc mirrors this file for human readers.

## Type mapping

| UI type (`types/artwork.ts`) | API (`types/index.ts`) |
|------------------------------|-------------------------|
| `id: string` | `id: number` |
| `category: 'Wall Art'` | `category: 'wall-art'` |
| `image: string` | `images?: ArtworkImage[]` |

Mapper: `src/lib/mappers/artwork.ts`. Portfolio and shop pages use the mapper for list and detail views.
