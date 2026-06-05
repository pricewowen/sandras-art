# Artwork service structure (`apps/artwork-service`)

Spring Boot 3.5 microservice (PROJ-41): Maven wrapper, Flyway migrations, health endpoint.

**Team role:** Backend (API) - Owen, Shiyun  
**Related Jira:** PROJ-41, PROJ-42, PROJ-43

## Run locally

1. Copy [`.env.example`](../../.env.example) to `.env` at repo root and set `POSTGRES_*` values.
2. From repo root: `docker compose up -d`
3. From this directory: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`) — Spring loads `../../.env` automatically.

Health: `GET http://localhost:8080/api/v1/health`

## Current package layout

Implementation uses `com.sandrasart.artworkservice` with `model/` (not `entity/`). PROJ-42 may align packages to the shared `com.sandrasart.*` layout documented in [repo-structure.md](../../docs/devops/repo-structure.md).

## Resources

- `src/main/resources/application.properties` — datasource (port **5433**), Flyway, springdoc
- `src/main/resources/db/migration/` — **sole** Flyway location for schema and seed (runs on startup)

| Script | Purpose |
|--------|---------|
| `V1__init_schema.sql` | Tables and constraints |
| `V2__seed_data.sql` | Local dev sample data |

See also [database/README.md](../../database/README.md) and [docs/database/database-scope.md](../../docs/database/database-scope.md).
