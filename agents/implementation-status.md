# Implementation status

**Last aligned:** 2026-06 — update this file when wiring ships.

Use this before saying a feature "works end-to-end."

## Frontend (`apps/frontend`)

| Feature | UI | API helper | Wired to backend |
|---------|----|------------|------------------|
| Home, about, contact | Done | — | N/A (static/mock) |
| Portfolio gallery (`/portfolio`) | Done | `getArtworks()` | **Yes** — via gateway + `lib/mappers/artwork.ts` |
| Shop gallery (`/shop`) | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Artwork detail pages | Done | — | **No** |
| Commission form | Done | `submitCommission()` | **No** — mock delay |
| Sign-in | Done | `login()` | **No** — shows demo message |
| Admin CMS (`/admin/*`) | Not started | — | — |
| Theme toggle | Done | — | N/A |

**Wiring order (team plan):**

1. Commission form (quick win)
2. Admin JWT + route guard
3. Artwork detail pages (mapper exists; portfolio + shop lists wired)
4. Admin CMS (depends on backend CRUD + auth)

## Backend APIs

| Endpoint | Status |
|----------|--------|
| `GET /artworks`, `GET /artworks/:id` | Implemented |
| `POST/PUT/DELETE /artworks` | **Not implemented** (contract exists) |
| `POST /commissions` | Implemented |
| `GET /commissions` | Implemented (JWT) |
| `POST /auth/login` | Implemented |
| Commission status / reply / email | Planned Sprint 3 |
| Customer auth routes in contract | Out of MVP scope |

## Infrastructure

| Item | Status |
|------|--------|
| Local Postgres (3 DBs) | Works via `docker compose` |
| IntelliJ `.run/` configs | Committed; no Docker in IDE |
| CI (`backend-ci.yml`, `frontend-ci.yml`) | Build on PR |
| Azure production deploy | TBD |
| `infra/` IaC | Placeholder |

## Docs vs code

- **Contract** [`docs/api/mvp-api-contract.md`](../docs/api/mvp-api-contract.md) may ahead of code — verify controllers before implementing UI against new fields.
- **Frontend-structure** doc mirrors this file for human readers.

## Type mapping (frontend wiring blocker)

| Mock UI (`types/artwork.ts`) | API (`types/index.ts`) |
|------------------------------|-------------------------|
| `id: string` | `id: number` |
| `category: 'Wall Art'` | `category: 'wall-art'` |
| `image: string` (local path) | `images?: ArtworkImage[]` (local paths or Blob URLs) |
| `status: 'Available' \| 'Sold'` | Derive from API fields (portfolio defaults to Available) |

Mapper: `src/lib/mappers/artwork.ts`. Portfolio uses API; shop/home still use mock data.
