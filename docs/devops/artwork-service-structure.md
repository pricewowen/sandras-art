# Artwork service structure (`apps/artwork-service`)

Spring Boot 3.5 microservice for portfolio listing, artwork detail, and Azure Blob image URLs.

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)  
**Related Jira:** PROJ-41, PROJ-42, PROJ-43  
**Port:** 8080 (internal) — public access via api-gateway `:8082`

## Run locally

1. Copy [`.env.example`](../../.env.example) to `.env` at repo root and set `POSTGRES_*` and `ARTWORK_DB_NAME`.
2. From repo root: `docker compose up -d`
3. Install shared library if needed: `cd libs/common-security && ./mvnw install -DskipTests`
4. From this directory: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`)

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

## Blob storage

`BlobStorageService` in artwork-service (not a separate microservice). Local dev uses `azure.storage.enabled=false` (no-op). Enable Azure upload in deployed environments.

See [database/README.md](../../database/README.md), [image-storage-plan.md](image-storage-plan.md), and [docs/database/database-scope.md](../database/database-scope.md).
