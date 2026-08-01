# Local development

How to run and test. Team-facing duplicate: [`README.md`](../README.md).

## Prerequisites

- Docker Desktop (running)
- Java **21** (IntelliJ Project SDK)
- Node **22** LTS (`apps/frontend`)
- Root `.env` from `.env.example` (include `APP_PAYMENTS_ALLOW_STUB=true` when Stripe key is blank)
- `apps/frontend/.env.local` from `.env.example`
- Per-service `apps/<service>/.env.example` files are documentation of Azure keys only — local Spring still loads the **root** `.env`
- Prod first-deploy checklist: [`docs/ops/env-production-checklist.md`](../docs/ops/env-production-checklist.md)

## Start Postgres (terminal — required first)

From repo root (`sandras-art/`):

```bash
docker compose up -d postgres
```

Windows: same command in PowerShell from the folder containing `docker-compose.yml`.

Postgres listens on **host port 5433**. Init script creates four databases on first volume (`artwork_db`, `commission_db`, `auth_db`, `order_db`).

Stop / reset:

```bash
docker compose down          # stop
docker compose down -v       # wipe data + re-init on next up
```

## Start apps (IntelliJ)

1. Import root `pom.xml` in Maven.
2. One-time: `./apps/artwork-service/mvnw.cmd -f pom.xml install -DskipTests`
3. Run **Start All Services** from `.run/` (or individual configs).

**IntelliJ does not start Docker.** No Docker steps in `.run/` files.

| Config | Port |
|--------|------|
| frontend | 3000 |
| api-gateway | 8082 |
| artwork-service | 8080 |
| commission-service | 8081 |
| auth-service | 8083 |
| order-service | 8084 |

## Verify

| Check | URL / command |
|-------|----------------|
| Gateway up | `http://localhost:8082/actuator/health` |
| Artwork API via gateway | `http://localhost:8082/api/v1/artworks` |
| Artwork health via gateway | `http://localhost:8082/api/v1/health` |
| Login | `POST http://localhost:8082/api/v1/auth/login` with seeded admin email (e.g. `admin@sandrasart.ca`; password from Flyway seeds, not docs) |
| Site | `http://localhost:3000` |

## Maven fallback (single service)

```bash
docker compose up -d postgres
cd apps/artwork-service && ../artwork-service/mvnw.cmd spring-boot:run
```

Use the matching `apps/<service>` directory and port from `application.properties`.

## Common failures

| Symptom | Fix |
|---------|-----|
| Connection refused `:5433` | Start Postgres in terminal |
| Password authentication failed | `.env` mismatch — `docker compose down -v` and recreate |
| `module not found` in IDE | Reimport root `pom.xml` |
| Gateway 502/503 | Upstream service not running |
| Frontend 404 on `/` only when gateway down | Static pages may still render; browser API needs Next BFF + gateway + backends |

## Swagger (direct to service)

Off by default — set `APP_SWAGGER_ENABLED=true` in root `.env` first.

- Artwork: `http://localhost:8080/api/v1/swagger-ui.html`
- Commission: `http://localhost:8081/api/v1/swagger-ui.html`
- Auth: `http://localhost:8083/api/v1/swagger-ui.html`
- Order: `http://localhost:8084/api/v1/swagger-ui.html`

Postman collection: [`docs/postman/`](../docs/postman/).
