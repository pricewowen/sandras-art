# Database folder

**Flyway migrations and seed data live in one place only** — inside the Spring Boot service that owns the schema:

```text
apps/artwork-service/src/main/resources/db/migration/
├── V1__init_schema.sql
└── V2__seed_data.sql
```

Flyway runs these scripts automatically when `artwork-service` starts (`spring.flyway.locations=classpath:db/migration`).

**Do not add duplicate SQL files here.** Edit migrations in the path above; keep [mvp-database-schema-v0.1.md](../docs/database/mvp-database-schema-v0.1.md) in sync when the schema changes.

## Related docs

| Document | Purpose |
|----------|---------|
| [docs/database/database-scope.md](../docs/database/database-scope.md) | ERD, schema doc, local Postgres setup |
| [docs/database/mvp-database-schema-v0.1.md](../docs/database/mvp-database-schema-v0.1.md) | Logical schema and naming conventions |
| [docs/devops/artwork-service-structure.md](../docs/devops/artwork-service-structure.md) | How to run the service locally |

## Local Postgres

Start the database container from the repo root:

```bash
docker compose up -d
```

Default host port: **5433** (see root `.env.example`).
