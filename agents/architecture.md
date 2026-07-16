# Architecture

High-level system map for agents. Details: [`docs/architecture/`](../docs/architecture/), C4 SVG in same folder.

## Request flow

```text
Browser (:3000)
    → API Gateway (:8082)  /api/v1/*
        → artwork-service   (:8080)  /api/v1/artworks/**
        → commission-service (:8081) /api/v1/commissions/**
        → auth-service      (:8083)  /api/v1/auth/**
```

Frontend **never** calls `:8080`–`:8083` in production or local dev config.

## Components

| Piece | Path | Port | Database |
|-------|------|------|----------|
| Frontend | `apps/frontend` | 3000 | — |
| API Gateway | `apps/api-gateway` | **8082** | — |
| Artwork service | `apps/artwork-service` | 8080 | `artwork_db` |
| Commission service | `apps/commission-service` | 8081 | `commission_db` |
| Auth service | `apps/auth-service` | 8083 | `auth_db` |
| JWT library | `libs/common-security` | — | — |

## Gateway routes

Configured in `apps/api-gateway/src/main/resources/application.properties`:

| Public path | Upstream |
|-------------|----------|
| `/api/v1/artworks/**` | `ARTWORK_SERVICE_URL` (default `http://localhost:8080`) |
| `/api/v1/commissions/**` | `COMMISSION_SERVICE_URL` (`:8081`) |
| `/api/v1/auth/**` | `AUTH_SERVICE_URL` (`:8083`) |
| `/api/v1/health` | artwork-service health |

Gateway health (not proxied): `GET /actuator/health` on `:8082`.

## CORS (local dev)

Browser CORS is configured **only on api-gateway** (`apps/api-gateway`). Microservices (`:8080`–`:8083`) are internal — no `CorsFilter`. Frontend calls gateway via `NEXT_PUBLIC_API_URL`.

## Authentication (ADR-001)

- **Choice:** Custom JWT (not Entra ID for MVP).
- **Login:** `POST /api/v1/auth/login` → `{ token, expiresIn }` (24h).
- **Protected routes:** `Authorization: Bearer <token>`.
- **Default admin (dev):** `admin@sandrasart.ca` / `SandrasArt1!` (seeded in auth_db via Flyway).

## Data ownership

| Service | Tables (Flyway in service) |
|---------|----------------------------|
| artwork-service | `artworks`, `artwork_images` |
| commission-service | commission request fields per wireframe |
| auth-service | admin user seed |

## Storage

- Artwork images: **Azure Blob** via `artwork-service` (`BlobStorageService`).
- Local dev: `azure.storage.enabled=false` uses no-op storage unless configured.

## Build

- Root `pom.xml` aggregates all backend modules.
- Install `libs/common-security` before first backend run:

```bash
./apps/artwork-service/mvnw.cmd -f pom.xml install -DskipTests
```

## Azure (planned)

Five App Services (frontend + gateway + 3 backends), Postgres flexible server (3 DBs), Blob + CDN. See [`docs/devops/azure-resource-plan.md`](../docs/devops/azure-resource-plan.md).
