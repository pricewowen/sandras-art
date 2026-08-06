# Architecture

High-level system map for agents. Details: [`docs/architecture/`](../docs/architecture/), C4 SVG in same folder.

## Request flow

```text
Browser (:3000)
    → Next same-origin BFF  /api/v1/*  and  /api/auth/*
        → API Gateway (:8082)  /api/v1/*
            → artwork-service   (:8080)  /api/v1/artworks/**
            → commission-service (:8081) /api/v1/commissions/**
            → auth-service      (:8083)  /api/v1/auth/**
            → order-service     (:8084)  /api/v1/orders/**
```

RSC and Route Handlers call the gateway via `INTERNAL_API_URL` (never loop back into Next). The browser never calls `:8080`–`:8084` directly. Postman and service-to-service calls still use the gateway at `:8082`.

See [httponly-bff.md](../docs/ops/httponly-bff.md).

## Components

| Piece | Path | Port | Database |
|-------|------|------|----------|
| Frontend | `apps/frontend` | 3000 | — |
| API Gateway | `apps/api-gateway` | **8082** | — |
| Artwork service | `apps/artwork-service` | 8080 | `artwork_db` |
| Commission service | `apps/commission-service` | 8081 | `commission_db` |
| Auth service | `apps/auth-service` | 8083 | `auth_db` |
| Order service | `apps/order-service` | 8084 | `order_db` |
| JWT library | `libs/common-security` | — | — |
| OpenRouter AI client | `libs/common-ai` | — | — |
| Stripe Checkout helper | `libs/common-payment` | — | — |

## Gateway routes

Configured in `apps/api-gateway/src/main/resources/application.properties`:

| Public path | Upstream |
|-------------|----------|
| `/api/v1/artworks/**` | `ARTWORK_SERVICE_URL` (default `http://localhost:8080`) |
| `/api/v1/commissions/**` | `COMMISSION_SERVICE_URL` (`:8081`) — `/commissions/internal` prefix denied on gateway |
| `/api/v1/auth/**` | `AUTH_SERVICE_URL` (`:8083`) — public auth only; `/auth/internal/` prefix denied on gateway |
| `/api/v1/orders/**` | `ORDER_SERVICE_URL` (`:8084`) — `/orders/internal` prefix denied on gateway |
| `/api/v1/health` | artwork-service health |
| `/api/v1/admin/ai/describe` | artwork-service (listed before general `/admin/**`) |
| `/api/v1/admin/ai/commission-*/**` | commission-service |
| `/api/v1/admin/**` | auth-service (users, Studio settings) |
| `/api/v1/payments/**` | artwork-service (Stripe shop webhook) |

Gateway health (not proxied): `GET /actuator/health` on `:8082`.

## CORS (local dev)

Browser CORS on api-gateway still exists for Postman or any client that hits `:8082` from another origin. Microservices (`:8080`–`:8084`) are internal with no `CorsFilter`. After the HttpOnly BFF, the browser uses same-origin `/api/v1` on Next (`NEXT_PUBLIC_API_URL`). Next talks to the gateway via `INTERNAL_API_URL`.

## Authentication (ADR-001)

- **Choice:** Custom JWT (not Entra ID for MVP).
- **Browser login:** `POST /api/auth/login` (Next BFF) → gateway `/auth/login` → HttpOnly `jwt` cookie on the Next origin (token is not returned to JS).
- **Gateway login (Postman / BFF upstream):** `POST /api/v1/auth/login` → `{ token, expiresIn, role }` (24h). JWT includes `role` claim (`ADMIN` | `SUPER_ADMIN` | `CUSTOMER`).
- **Register:** `POST /api/v1/auth/register` — customers only; sign-up UI requires Terms + Privacy checkbox (`acceptedTerms`, client-only).
- **Protected API:** BFF attaches `Authorization: Bearer <token>` from the HttpOnly cookie when proxying to the gateway. Session UI uses `GET /api/auth/session`.
- **Default admin (dev):** `admin@sandrasart.ca` (seeded in auth_db via Flyway; password not documented in markdown). Roles: `ADMIN` and `SUPER_ADMIN` (user management).

## Data ownership

| Service | Tables (Flyway in service) |
|---------|----------------------------|
| artwork-service | `artworks`, `artwork_images` |
| commission-service | commission request fields per wireframe |
| auth-service | admin + customer users (seed includes default admin) |
| order-service | orders / order status |

## Storage

- Artwork images: **Azure Blob** via `artwork-service` (`BlobStorageService`).
- Local default in root `.env.example` is `AZURE_STORAGE_ENABLED=true` (real Blob when keys are set). Set `false` for no-op storage when Blob is unavailable.

## Payments

- **Stripe** when `STRIPE_SECRET_KEY` / `stripe.secret-key` is set (`StripePaymentAdapter` in artwork-service and commission-service). Shop Purchase and commission offer checkout are wired.
- Missing/blank key → **`LoggingPaymentAdapter`** only when `APP_PAYMENTS_ALLOW_STUB=true` (no real charge; commission stub marks paid immediately for local/demo). Azure must set `STRIPE_SECRET_KEY` and leave stub off.

## Build

- Root `pom.xml` aggregates all backend modules.
- Install shared libs before first backend run:

```bash
cd libs/common-security && ./mvnw install -DskipTests && cd ../common-ai && ./mvnw install -DskipTests && cd ../common-payment && ./mvnw install -DskipTests
```
## Azure (deployed)

App Services (frontend + gateway + artwork, commission, auth, order) and Postgres flexible server (**4 DBs**) in **Canada Central**, with Blob storage. CD via `azure-deploy.yml`: push to **`develop`** deploys **dev + staging**; push to **`main`** deploys **prod**. See [`docs/ops/azure-resources.md`](../docs/ops/azure-resources.md) and README Project Links.
