# Implementation status

**Last aligned:** 2026-07-02 — update this file when wiring ships.

Use this before saying a feature "works end-to-end."

## Frontend (`apps/frontend`)

| Feature | UI | API helper | Wired to backend |
|---------|----|------------|------------------|
| Home, about, contact | Done | — | N/A (static content) |
| Home Available Now strip | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Portfolio gallery (`/portfolio`) | Done | `getArtworks()` | **Yes** — via gateway + `lib/mappers/artwork.ts` |
| Shop gallery (`/shop`) | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Artwork detail (`/portfolio/[id]`, `/shop/[id]`) | Done | `getArtworkById()` | **Yes** |
| Commission form | Done | `submitCommission()` | **Yes** — `POST /commissions` |
| Public sign-in (`/sign-in`) | Done | `login()` | **No** — demo delay + "not available" message |
| Admin login (`/admin/login`) | Done | direct `fetch` | **Yes** — JWT stored in `localStorage` |
| Admin commissions list | Done | — | **Partial** — auth guard; list uses mock data |
| Admin commission detail | Placeholder | — | **No** |
| Admin portfolio CMS | Not started | — | — |
| Theme toggle | Done | — | N/A |
| Instagram feed, category cards | Done | — | Static/mock data |

**Remaining frontend work:**

1. Wire admin commissions list → `GET /commissions` (JWT)
2. Build admin commission detail → `GET /commissions/:id`, reply, status
3. Build admin portfolio CMS → artwork CRUD endpoints
4. Replace public `/sign-in` demo or redirect to `/admin/login`

## Backend APIs

| Endpoint | Status |
|----------|--------|
| `GET /artworks`, `GET /artworks/:id` | Implemented |
| `POST/PUT/DELETE /artworks` | Implemented (multipart + Blob upload) |
| `POST /commissions` | Implemented |
| `GET /commissions` | Implemented (JWT) |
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
