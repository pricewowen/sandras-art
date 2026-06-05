# Database scope

**Team role:** Software Architect (Database) - Jasmeen, Nikitha

| File | Status |
|------|--------|
| [entity-relationship-diagram.svg](entity-relationship-diagram.svg) | Complete (PROJ-30) |
| [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) | Complete (PROJ-36) — **snake_case** columns aligned with Flyway |
| Local setup notes | Planned (PROJ-39) |

PostgreSQL + Flyway. Local dev database uses root `docker-compose.yml` (PROJ-15).

## Flyway (single source)

All migration and seed SQL lives in **`apps/artwork-service/src/main/resources/db/migration/`** only. Flyway runs on service startup. There is no duplicate copy under `database/` — see [database/README.md](../../database/README.md).

| Script | Purpose |
|--------|---------|
| `V1__init_schema.sql` | Tables and constraints |
| `V2__seed_data.sql` | Local dev sample data |

**Naming:** PostgreSQL columns are **`snake_case`**; Java entities and JSON API use **`camelCase`**. Update [mvp-database-schema-v0.1.md](mvp-database-schema-v0.1.md) when DDL changes.
