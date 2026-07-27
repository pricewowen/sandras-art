# Architecture scope

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)  
**Last updated:** 2026-07-24

| File | Status |
|------|--------|
| [adr-auth.md](adr-auth.md) | Accepted (PROJ-31) — JWT via `auth-service` |
| [adr-payment.md](adr-payment.md) | Accepted (PROJ-236) — Stripe Checkout; stub when no key |
| [sandra-art-c4-microservices-v3.svg](sandra-art-c4-microservices-v3.svg) | C4 container diagram — full detail (PROJ-28) |
| [sandra-art-c4-slide.svg](sandra-art-c4-slide.svg) | C4 slide diagram — simplified for presentations |
| [cms-decision.md](cms-decision.md) | Accepted (PROJ-8) |
| [nfr.md](nfr.md) | Complete (PROJ-34) |

## Frontend routes (not separate services)

| Route | Backend |
|-------|---------|
| `/portfolio`, `/portfolio/[id]` | `artwork-service` — `GET /artworks?listing=portfolio` |
| `/shop`, `/shop/[id]` | `artwork-service` — `GET /artworks?listing=shop&shopStatus=available` |
| `/admin/*` | Next.js + JWT; admin CRUD on artwork, commission inbox, orders, users, Studio settings, Admin AI |
| `/commission` | `commission-service` — `POST /commissions` (guest; login optional) |
| `/sign-in`, `/sign-up`, `/account` | `auth-service` — register / login / customer account |

## Identity and accounts

| Actor | Stored where | MVP status |
|-------|--------------|------------|
| **Sandra (admin)** | `auth_db.admin` in **auth-service** | Implemented — login via `POST /auth/login`; role `ADMIN` |
| **Super admin** | `auth_db.admin` with `SUPER_ADMIN` role | **Done** — multi-admin create/disable via `/admin/users` (PROJ-227) |
| **Customer accounts** | `auth_db.customer` | **Optional** — register/login/reset implemented; guest commission still works without an account |
| **Visitors / commission clients** | Contact fields on `commission_db.commission_requests` | Implemented — guest form; phone optional, province required |

There is no separate user-service. Admin and customer credentials live in PostgreSQL `auth_db`; guest identity can remain inline on each commission request.

## Implemented architecture (2026-07-23)

| Component | Status |
|-----------|--------|
| API Gateway (`apps/api-gateway`) | Implemented — port 8082; routes + CORS; denies public `/auth/internal/**` and `/orders/internal` |
| Artwork service | Implemented — `artwork_db`, Azure Blob adapter; JWT + live enabled check |
| Commission service | Implemented — `commission_db`, **Gmail SMTP** notifications; JWT + live enabled check |
| Auth service | Implemented — `auth_db`, JWT issuance, register, forgot/reset password, admin + customer APIs, internal account-status |
| Order service | Implemented — `order_db`; admin + customer order APIs; JWT + live enabled check |
| Cart / payment microservice | **Not built** — Stripe adapters live in artwork-service and commission-service |
| File storage microservice | **Not built** — blob handled by artwork-service / commission reference uploads |
| Notification microservice | **Not built** — email adapters live in auth-service, commission-service, and order-service (Gmail; each honors `EMAIL_ENABLED`) |
| Admin AI (`/admin/ai/**`) | Implemented — OpenRouter via `libs/common-ai`; keys in Azure Key Vault (Studio settings) |

**JWT:** `auth-service` issues tokens; the gateway **routes only**. Downstream services validate JWTs via `libs/common-security`. See [mvp-api-contract.md](../api/mvp-api-contract.md#authentication).

**Payments (S4):** No shopping-cart database. Shop checkout → artwork-service + Stripe; commission acceptance (full offer) → commission-service + Stripe. Stub when `STRIPE_SECRET_KEY` unset. See [adr-payment.md](adr-payment.md).

**Databases (4):** `artwork_db`, `commission_db`, `auth_db`, `order_db` — see [database-scope.md](../database/database-scope.md).

Public API: `http://localhost:8082/api/v1` (gateway). See [mvp-api-contract.md](../api/mvp-api-contract.md).
