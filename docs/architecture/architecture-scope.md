# Architecture scope

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)

| File | Status |
|------|--------|
| [adr-auth.md](adr-auth.md) | Accepted (PROJ-31) — JWT via `auth-service` |
| [sandra-art-c4-microservices-v3.svg](sandra-art-c4-microservices-v3.svg) | C4 container diagram — full detail (PROJ-28) |
| [sandra-art-c4-slide.svg](sandra-art-c4-slide.svg) | C4 slide diagram — simplified for presentations |
| [cms-decision.md](cms-decision.md) | Accepted (PROJ-8) |
| [nfr.md](nfr.md) | Complete (PROJ-34) |

## Frontend routes (not separate services)

| Route | Backend |
|-------|---------|
| `/portfolio`, `/portfolio/[id]` | `artwork-service` — `GET /artworks?listing=portfolio` |
| `/shop`, `/shop/[id]` | `artwork-service` — `GET /artworks?listing=shop&shopStatus=available` |
| `/admin/*` | Next.js + JWT; admin CRUD on artwork, commission inbox APIs |
| `/commission` | `commission-service` — `POST /commissions` (guest, no login) |

## Identity and accounts

| Actor | Stored where | MVP status |
|-------|--------------|------------|
| **Sandra (admin)** | `auth_db.admin` in **auth-service** | Implemented — single admin row; login via `POST /auth/login` |
| **Visitors / commission clients** | **No account** — contact fields on `commission_db.commission_requests` | Implemented — guest form only |
| **Customer `users` table** | Not in Flyway | **Out of MVP** — legacy ERD only; no `/users` API |
| **Super admin / multi-admin** | Would extend `auth_db.admin` (roles) | Planned S3 — PROJ-227 |

There is no separate user-service. Admin credentials live in PostgreSQL `auth_db`; guest identity is inline on each commission request (name, email, phone).

## Implemented architecture (2026-06)

The C4 slide diagram and ERD match the current codebase:

| Component | Status |
|-----------|--------|
| API Gateway (`apps/api-gateway`) | Implemented — port 8082; JWT validate on protected routes |
| Artwork service | Implemented — `artwork_db`, Azure Blob adapter |
| Commission service | Implemented — `commission_db`, email adapter (SendGrid planned S3) |
| Auth service | Implemented — `auth_db`, JWT issuance via `libs/common-security` |
| Cart / payment microservice | **Not built** — no shopping cart; Helcim adapters planned **inside** artwork + commission (S4) |
| File storage microservice | **Not built** — blob handled by artwork-service |
| Notification microservice | **Not built** — SendGrid adapter in commission-service |

**JWT:** `auth-service` issues tokens; gateway and admin routes on artwork/commission validate via `libs/common-security`. See [mvp-api-contract.md](../api/mvp-api-contract.md#authentication).

**Payments (S4):** No fifth service and no cart database. Shop checkout → `artwork-service` + Helcim; commission deposit → `commission-service` + Helcim. Shared Helcim client code may live in `libs/` (TBD — PROJ-236).

Public API: `http://localhost:8082/api/v1` (gateway). See [mvp-api-contract.md](../api/mvp-api-contract.md).
