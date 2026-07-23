# Implementation status

**Last aligned:** 2026-07-20 (mid Sprint 4) — update this file when wiring ships.

Use this before saying a feature "works end-to-end."

## Frontend (`apps/frontend`)

| Feature | UI | API helper | Wired to backend |
|---------|----|------------|------------------|
| Home, about, contact | Done | — | N/A (static content; contact details in `contact.ts` are placeholders until client confirms) |
| Home Available Now strip | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Portfolio gallery (`/portfolio`) | Done | `getArtworks()` | **Yes** — via gateway + `lib/mappers/artwork.ts` |
| Shop gallery (`/shop`) | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Artwork detail (`/portfolio/[id]`, `/shop/[id]`) | Done | `getArtworkById()` | **Yes** |
| Shop Purchase button | Present | — | **No** — UI stub; Stripe checkout not live (`LoggingPaymentAdapter` on backend) |
| Commission form | Done | `submitCommission()` | **Yes** — multi-step UI; `POST /commissions` (+ reference image upload) |
| Sign-in (`/sign-in`) | Done | `login()` | **Yes** — shared admin + customer; JWT `role` → admin or customer destination |
| Sign-up (`/sign-up` + auth modal) | Done | `registerCustomer()` | **Yes** — requires **Terms of Use + Privacy Policy** checkbox (`acceptedTerms`, client-only; not sent to API) |
| Forgot password UI | Button only | `forgotPassword` API exists | **Partial** — auth-service endpoints exist; sign-in UI control not fully wired |
| Privacy / Terms (`/privacy`, `/terms`) | Done | — | N/A — Alberta PIPA + Internet Sales Contract Regulation copy; identity **Sandra Armstrong** (no trade name on legal pages) |
| Customer account (`/account`) | Placeholder | — | **Partial** — layout guard; commission/order history TBD (public reviews **cancelled**, not Sprint 5) |
| Admin dashboard | Done | — | **Yes** — `/admin/dashboard` |
| Admin commissions list | Done | `getCommissions()` | **Yes** — JWT; unwraps paginated `items` |
| Admin commission detail | Done | `getCommissionById()` / reply / status | **Yes** — reply + Accept/Decline |
| Admin listings / works | Done | `getArtworks()` | **Yes** — `/admin/listings`, `/admin/works` |
| Admin artwork add / edit | Done | `createArtwork()` / `updateArtwork()` | **Yes** — multipart → gateway → Azure Blob |
| Admin orders | Done | `getOrders()` / status | **Yes** — list + detail (payments still stub) |
| Admin users (super admin) | Done | admin user APIs | **Yes** — `/admin/users` |
| Theme toggle | Done | — | N/A |
| Instagram feed, category cards | Done | `fetchLiveInstagramPosts()` | **Yes** when `INSTAGRAM_ACCESS_TOKEN` set (cards use post `permalink`); error notice if missing/fail. Category cards still static. |
| Auth modal / standalone cards | Done | — | Mobile: dialog body / card scroll when content exceeds viewport |

**Remaining frontend work:**

1. Admin artwork delete UI (API already supports `DELETE /artworks/:id`)
2. Wire forgot-password UI to auth-service endpoints
3. Live Stripe checkout UI (blocked on merchant account + adapter)
4. Commission-form privacy notice (signup terms checkbox already done)
5. Customer account history beyond placeholder

**Auth:** **`/sign-in`** and **`/sign-up`** (also via auth modal). Login response and JWT include `role` (`ADMIN` | `SUPER_ADMIN` | `CUSTOMER`). Post-login: admin → `/admin/dashboard` (or commissions), customer → `/account`. `/admin/*` requires admin roles; `/account` requires customer. Legacy `/admin/login` redirects to `/sign-in`. Emails normalized (trim + lowercase) on register/login.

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
| `POST /auth/register` | Implemented (customers only) |
| `POST /auth/forgot-password` | Implemented |
| `POST /auth/reset-password` | Implemented |
| Commission / auth email | **Gmail SMTP** (`GMAIL_*`); auth can disable with `EMAIL_ENABLED=false` |
| Orders API (`order-service`) | Implemented (CRUD/status); public checkout not live |
| Stripe card payments | **Stub** — `LoggingPaymentAdapter` only |
| Admin AI (`/admin/ai/**`) | **Not implemented** (planned admin-only assist) |

## Infrastructure

| Item | Status |
|------|--------|
| Local Postgres (4 logical DBs: artwork, commission, auth, order) | Works via `docker compose` + init SQL |
| IntelliJ `.run/` configs | Committed; no Docker in IDE |
| CI (`backend-ci.yml`, `frontend-ci.yml`) | Build on PR |
| CD (`azure-deploy.yml`) | Deploys App Services on push to `develop` (frontend, gateway, artwork, commission, auth, order) |
| Azure dev environment | Deployed Canada Central — see README Project Links |
| `infra/` IaC | Placeholder (no Bicep/Terraform yet) |

## Docs vs code

- **Contract** [`docs/api/mvp-api-contract.md`](../docs/api/mvp-api-contract.md) — keep in sync with controllers when endpoints change.
- **Frontend-structure** [`docs/devops/frontend-structure.md`](../docs/devops/frontend-structure.md) — mirrors routes and wiring for human readers.
- **Legal pages** — public copy under `/privacy` and `/terms`; Alberta PIPA + Internet Sales Contract Regulation.

## Type mapping

| UI type (`types/artwork.ts`) | API (`types/index.ts`) |
|------------------------------|-------------------------|
| `id: string` | `id: number` |
| `category: 'Wall Art'` | `category: 'wall-art'` |
| `image: string` | `images?: ArtworkImage[]` |

Mapper: `src/lib/mappers/artwork.ts`. Portfolio and shop pages use the mapper for list and detail views.
