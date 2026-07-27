# Database scope

**Team role:** Software Architect (Database) - Jasmeen, Nikitha  
**Last updated:** 2026-07-20

| File | Status |
|------|--------|
| [entity-relationship-diagram.svg](entity-relationship-diagram.svg) | Complete (PROJ-30) — physical ERD (matches Flyway; update when adding DBs) |
| [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) | Complete (PROJ-36) — **snake_case** columns aligned with Flyway (mid-Sprint 4) |
| Local setup notes | Complete — see [database/README.md](../../database/README.md) |
| Admin DB usage (artwork) | Complete — [artwork-service-admin-database-usage.md](../../apps/artwork-service/docs/artwork-service-admin-database-usage.md) |
| Admin DB usage (commission) | Complete — [commission-service-admin-database-usage.md](../../apps/commission-service/docs/commission-service-admin-database-usage.md) |

PostgreSQL + Flyway. Local dev uses root `docker-compose.yml` (PROJ-15) with **four databases** on port **5433**: `artwork_db`, `commission_db`, `auth_db`, `order_db`.

## Flyway (per service)

Each microservice owns its schema. There is no shared migration path.

| Service | Database | Migration path |
|---------|----------|----------------|
| artwork-service | `artwork_db` | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | `commission_db` | `apps/commission-service/src/main/resources/db/migration/` |
| auth-service | `auth_db` | `apps/auth-service/src/main/resources/db/migration/` |
| order-service | `order_db` | `apps/order-service/src/main/resources/db/migration/` |

Docker init script `database/init/01-create-databases.sql` creates all four databases on first `docker compose up`.

**After schema changes:** run `docker compose down -v && docker compose up -d`, then start each service so Flyway runs.

## Current migrations (verified 2026-07-20)

List migration folders before documenting version numbers. Highest version files present:

| Service | Scripts | Tables (primary) |
|---------|---------|------------------|
| artwork-service | **V1–V19** (`V19__remove_admin_test_seed_data.sql`) | `artworks`, `artwork_images` |
| commission-service | **V1–V13** (`V13__commission_inbox_index.sql`) | `commission_requests`, `commission_images` |
| auth-service | **V1–V9** (`V9__password_reset_tokens.sql`) | `admin`, `customer`, `password_reset_tokens` |
| order-service | **V1–V5** (`V5__normalize_phone_format.sql`) | shop order tables |

**Naming:** PostgreSQL columns are **`snake_case`**; Java entities and JSON API use **`camelCase`**. Update [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) when DDL changes.
