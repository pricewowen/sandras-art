# Database scope

**Team role:** Software Architect (Database) - Jasmeen, Nikitha

| File | Status |
|------|--------|
| [entity-relationship-diagram.svg](entity-relationship-diagram.svg) | Complete (PROJ-30) — physical ERD (three databases, matches Flyway) |
| [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) | Complete (PROJ-36) — **snake_case** columns aligned with Flyway |
| Local setup notes | Complete — see [database/README.md](../../database/README.md) |
| Admin DB usage (artwork) | Complete — [artwork-service-admin-database-usage.md](../../apps/artwork-service/docs/artwork-service-admin-database-usage.md) |
| Admin DB usage (commission) | Complete — [commission-service-admin-database-usage.md](../../apps/commission-service/docs/commission-service-admin-database-usage.md) |

PostgreSQL + Flyway. Local dev uses root `docker-compose.yml` (PROJ-15) with **three databases** on port **5433**: `artwork_db`, `commission_db`, `auth_db`.

## Flyway (per service)

Each microservice owns its schema. There is no shared migration path.

| Service | Database | Migration path |
|---------|----------|----------------|
| artwork-service | `artwork_db` | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | `commission_db` | `apps/commission-service/src/main/resources/db/migration/` |
| auth-service | `auth_db` | `apps/auth-service/src/main/resources/db/migration/` |

Docker init script `database/init/01-create-databases.sql` creates all three databases on first `docker compose up`.

**After schema changes:** run `docker compose down -v && docker compose up -d`, then start each service so Flyway runs.

## Current migrations

| Service | Scripts | Tables |
|---------|---------|--------|
| artwork-service | `V1`–`V8` (see service `db/migration/`) | `artworks`, `artwork_images` |
| commission-service | `V1__commission_requests.sql`, `V2__commission_status_and_reply.sql` | `commission_requests` |
| auth-service | `V1__admin.sql`, `V2__seed_admin.sql` | `admin` |

**Naming:** PostgreSQL columns are **`snake_case`**; Java entities and JSON API use **`camelCase`**. Update [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) when DDL changes.
