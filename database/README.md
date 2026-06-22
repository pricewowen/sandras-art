# Database folder

Each microservice owns its own PostgreSQL database and Flyway migrations.

| Service | Database | Migration path |
|---------|----------|----------------|
| artwork-service | `artwork_db` | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | `commission_db` | `apps/commission-service/src/main/resources/db/migration/` |
| auth-service | `auth_db` | `apps/auth-service/src/main/resources/db/migration/` |

Local Postgres runs via root `docker-compose.yml` (host port **5433**). The init script at `database/init/01-create-databases.sh` creates all three databases on first startup.

This folder is for **local database bootstrap only**. Schema DDL lives in each service's Flyway path (see table above). Azure Postgres/IaC belongs under [`infra/`](../infra/).

**Do not add duplicate SQL files here.** Edit migrations in each service path only.

## Reset after schema changes

```bash
docker compose down -v
docker compose up -d
```

Then start each service so Flyway runs against its own database.

## Related docs

| Document | Purpose |
|----------|---------|
| [docs/database/database-scope.md](../docs/database/database-scope.md) | ERD, schema doc, local Postgres setup |
| [docs/database/mvp-database-schema-v0.1.md](../docs/database/mvp-database-schema-v0.1.md) | Logical schema and naming conventions |
