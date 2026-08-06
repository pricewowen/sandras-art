# Implementation status

**Last aligned:** 2026-08-05 — Email-change ownership fan-out (auth → order + commission) + Jasmeen QA fixes + docs sync.

Use this before saying a feature "works end-to-end."

## Frontend (`apps/frontend`)

| Feature | UI | API helper | Wired to backend |
|---------|----|------------|------------------|
| Home, about, contact | Done | — | N/A (static content; client handover complete Aug 2026). Address/hours live in `contact.ts`; phone still uses a placeholder until Sandra confirms — update via team if needed. Contact visit media is a static Calgary street image plus **Open on Google Maps** (external link, Instagram follow-button style). No Maps iframe embed. |
| Home Available Now strip | Done | `getArtworks()` | **Yes** — `listing=shop`, `shopStatus=available` |
| Portfolio gallery (`/portfolio`) | Done | `getArtworks()` + `getArtworkFacets()` | **Yes** — URL filters/page hit gateway; RSC seeds first page |
| Shop gallery (`/shop`) | Done | `getArtworks()` + `getArtworkFacets()` | **Yes** — same server pagination as portfolio |
| Artwork detail (`/portfolio/[id]`, `/shop/[id]`) | Done | `getArtworkById()` | **Yes** |
| Header site search | Done | `searchArtworks()` | **Yes** — `GET /artworks/search` (no full-catalog download) |
| Shop checkout (`/shop/[id]/purchase`) | Done | `checkoutArtwork()` | **Yes** — Stripe when `STRIPE_SECRET_KEY` set; stub only when `APP_PAYMENTS_ALLOW_STUB=true` |
| Commission form | Done | `submitCommission()` | **Yes** — multi-step UI; Terms + Privacy checkbox; `POST /commissions` (+ reference image upload) |
| Sign-in (`/sign-in`) | Done | `login()` | **Yes** — shared admin + customer; JWT `role` → admin or customer destination |
| Sign-up (`/sign-up` + auth modal) | Done | `registerCustomer()` | **Yes** — requires **Terms of Use + Privacy Policy** checkbox (`acceptedTerms`, client-only; not sent to API) |
| Forgot password UI | Done | `requestPasswordReset()` / `resetPasswordWithToken()` | **Yes** — `/forgot-password`, email link → `/reset-password?token=…`, auth-service SMTP when configured |
| Privacy / Terms (`/privacy`, `/terms`) | Done | — | N/A — Alberta PIPA + Internet Sales Contract Regulation copy; identity **Sandra Armstrong** (no trade name on legal pages) |
| Customer account (`/account`, `/account/commissions`, `/account/orders` + detail routes) | Done | profile APIs, `getMyCommissions()`, `getMyOrders()`, detail helpers, `checkoutCommission()` | **Yes** — settings + history + pay offer when Awaiting Payment |
| Admin dashboard | Done | — | **Yes** — `/admin/dashboard` |
| Admin commissions list | Done | `getCommissions()` | **Yes** — JWT; unwraps paginated `items` |
| Admin commission detail | Done | `getCommissionById()` / `sendCommissionOffer()` / decline / AI summary + draft reply | **Yes** — Send offer (CAD) + Decline; AI drafts are advisory until Apply |
| Admin listings / works | Done | `getArtworks()` + `getArtworkFacets()` | **Yes** — `/admin/listings`, `/admin/works` (server page + facets) |
| Admin artwork add / edit / delete | Done | `createArtwork()` / `updateArtwork()` / `deleteArtwork()` | **Yes** — multipart → gateway → Azure Blob; delete UI on edit form |
| Admin orders | Done | `getOrders()` / status | **Yes** — list + detail |
| Admin users (super admin) | Done | admin user APIs | **Yes** — `/admin/users` |
| Studio settings | Done | AI + Instagram settings APIs | **Yes** — `/admin/settings`; OpenRouter rotate is SUPER_ADMIN; Instagram any admin |
| Admin AI assist | Done | `aiDescribeArtwork` / `aiCommissionSummary` / `aiCommissionDraftReply` | **Yes** — `/admin/ai/**` via artwork + commission services |
| Theme toggle | Done | — | N/A |
| Instagram feed, category cards | Done | `fetchLiveInstagramPosts()` | **Yes** when Studio Instagram token is in Key Vault (cards use post `permalink`); error notice if missing/fail. Category cards still static. |
| Auth modal / standalone cards | Done | — | Mobile: dialog body / card scroll when content exceeds viewport |

**Auth:** **`/sign-in`** and **`/sign-up`** (also via auth modal). JWT is **HttpOnly** via `/api/auth/*` BFF; browser uses same-origin `/api/v1` proxy. Session UI from `GET /api/auth/session`. Post-login: admin → `/admin/dashboard`, customer → `/` (`CUSTOMER_POST_LOGIN_PATH`). `/admin/*` requires admin roles; `/account` requires customer (`src/proxy.ts` decode-only role redirect for UX; cryptographic auth remains gateway Bearer + `/auth/me`). Soft-disabled accounts fail subsequent API calls via live `enabled` checks. Emails normalized (trim + lowercase) on register/login.

**Artwork CMS notes:** Create/update require JWT. Image uploads need Azure Blob enabled on artwork-service (`azure.storage.enabled=true`); metadata-only saves without new files still work when storage is off. New files on edit **replace all** existing images.

## Backend APIs

| Endpoint | Status |
|----------|--------|
| `GET /artworks`, `GET /artworks/:id` | Implemented — list supports browse filters, sort, page size 12 |
| `GET /artworks/facets` | Implemented — bounds + chip counts for browse sidebar |
| `GET /artworks/search` | Implemented — short free-text hits for header search |
| `POST/PUT/DELETE /artworks` | Implemented (multipart + Blob upload) |
| `POST /commissions` | Implemented |
| `POST /commissions/:id/images` | Implemented (multipart reference upload) |
| `GET /commissions` | Implemented (ADMIN / SUPER_ADMIN JWT, paginated) |
| `GET /commissions/:id` | Implemented (ADMIN / SUPER_ADMIN JWT) |
| `PATCH /commissions/:id/status` | Implemented (ADMIN / SUPER_ADMIN JWT) — Reject → `Closed` only |
| `POST /commissions/:id/offer` | Implemented (ADMIN / SUPER_ADMIN JWT) — exact CAD offer → `Awaiting Payment` (admin message via offer/status only; no `/reply` route) |
| `POST /commissions/:id/checkout` | Implemented (`CUSTOMER` / `ADMIN` / `SUPER_ADMIN` JWT, owner email) — full offer payment |
| `POST /commissions/payments/webhook` | Implemented (Stripe signature) — marks paid → `In Progress` |
| `POST /auth/login` | Implemented |
| `POST /auth/register` | Implemented (customers only) |
| `POST /auth/forgot-password` | Implemented |
| `POST /auth/reset-password` | Implemented (rejects same-as-current password) |
| `POST /auth/me/email-change`, `POST /auth/confirm-email-change` | Implemented — customer confirm fans out email ownership to order + commission (fail-closed) before JWT |
| `GET /commissions/my`, `GET /commissions/my/:id` | Implemented (`CUSTOMER` / `ADMIN` / `SUPER_ADMIN` JWT; stays linked after email-change fan-out) |
| `GET /orders/my`, `GET /orders/my/:id` | Implemented (`CUSTOMER` / `ADMIN` / `SUPER_ADMIN` JWT; stays linked after email-change fan-out) |
| `GET /auth/internal/account-status` | Implemented (service-to-service; gateway denied) |
| `POST /orders/internal` | Implemented (artwork → order; gateway denied) |
| `POST /orders/internal/reassign-email` | Implemented (auth email-change fan-out; gateway denied) |
| `POST /commissions/internal/reassign-email` | Implemented (auth email-change fan-out; gateway denied) |
| Auth / commission / order email | **Gmail SMTP** (`GMAIL_*`); each service honors `EMAIL_ENABLED=false` |
| Orders API (`order-service`) | Implemented (CRUD/status); shop orders via Stripe webhook when checkout live |
| Stripe shop + commission checkout | **Live when `STRIPE_SECRET_KEY` set** — `libs/common-payment` adapters via artwork-service and commission-service. Stub only when `APP_PAYMENTS_ALLOW_STUB=true` (commission stub marks paid immediately). Azure leaves stub off. |
| Admin AI (`/admin/ai/**`) | **Implemented** — OpenRouter via `libs/common-ai`; key + Instagram token from Key Vault (Studio settings). Frontend wires describe / summary / draft reply |

## Infrastructure

| Item | Status |
|------|--------|
| Local Postgres (4 logical DBs: artwork, commission, auth, order) | Works via `docker compose` + init SQL |
| IntelliJ `.run/` configs | Committed; no Docker in IDE |
| CI (`backend-ci.yml`, `frontend-ci.yml`, `playwright.yml`) | Build on PR; Playwright E2E on `develop` + dispatch (Azure Dev gateway, not prod) |
| CD (`azure-deploy.yml`) | Deploys **dev** App Services on push to `develop`, **prod** on push to `main` |
| Azure environments | **Dev + Staging + Prod** (Canada Central) — see README |
| IaC | None in repo (portal + `azure-deploy.yml`) |

## Docs vs code

- **Contract** [`docs/api/contract.md`](../docs/api/contract.md) — keep in sync with controllers when endpoints change.
- **Frontend-structure** [`docs/ops/frontend.md`](../docs/ops/frontend.md) — mirrors routes and wiring for human readers.
- **Legal pages** — public copy under `/privacy` and `/terms`; Alberta PIPA + Internet Sales Contract Regulation.

## Type mapping

| UI type (`types/artwork.ts`) | API (`types/index.ts`) |
|------------------------------|-------------------------|
| `id: string` | `id: number` |
| `category: 'Wall Art'` | `category: 'wall-art'` |
| `image: string` | `images?: ArtworkImage[]` |

Mapper: `src/lib/mappers/artwork.ts`. Portfolio and shop pages use the mapper for list and detail views.
