# Artwork service structure (`apps/artwork-service`)

Spring Boot 3.5 microservice for portfolio listing, artwork detail, and Azure Blob image URLs.

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)  
**Related Jira:** PROJ-41, PROJ-42, PROJ-43  
**Port:** 8080 (internal) — public access via api-gateway `:8082`

## Run locally

**Recommended:** Open the repo in IntelliJ and use the shared `.run/` configs (see root [README.md](../../README.md)).

**First:** from repo root in a terminal:

```bash
docker compose up -d postgres
```

- **Start All Services** — all backends + gateway + frontend
- **artwork-service** — this service only (Postgres must already be running)

**Prerequisites:** Docker Desktop running, root `.env` from [`.env.example`](../../.env.example), one-time `npm install` in `apps/frontend` if using the compound config.

**Maven fallback** (from repo root after `docker compose up -d postgres`):

```bash
./apps/artwork-service/mvnw -f pom.xml install -DskipTests
cd apps/artwork-service && ./mvnw spring-boot:run
```

Health (direct): `GET http://localhost:8080/api/v1/health`  
Public (via gateway): `GET http://localhost:8082/api/v1/artworks`

## Package layout

`com.sandrasart.artworkservice` — `controller`, `dto`, `entity`, `repository`, `service`, `storage`, `config`

## Resources

- `src/main/resources/application.properties` — datasource (`artwork_db` on port **5433**), Flyway, blob storage flags
- `src/main/resources/db/migration/` — artwork schema and seed only

| Script | Purpose |
|--------|---------|
| `V1__init_schema.sql` | `artworks`, `artwork_images` |
| `V2__seed_data.sql` | Local dev sample data |
| `V3`–`V7` | Style, listing/shop status, local image paths, shop seed, catalog fixes |

See `src/main/resources/db/migration/` for the full chain.

## Blob storage

`BlobStorageService` in artwork-service (not a separate microservice). Local dev uses `azure.storage.enabled=false` (no-op). Enable Azure upload in deployed environments.

See [database/README.md](../../database/README.md), [image-storage-plan.md](image-storage-plan.md), and [docs/database/database-scope.md](../database/database-scope.md).
