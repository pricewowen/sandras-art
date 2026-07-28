# Database folder

Each microservice owns its own PostgreSQL database and Flyway migrations.

| Service | Database | Migration path |
|---------|----------|----------------|
| artwork-service | `artwork_db` | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | `commission_db` | `apps/commission-service/src/main/resources/db/migration/` |
| auth-service | `auth_db` | `apps/auth-service/src/main/resources/db/migration/` |
| order-service | `order_db` | `apps/order-service/src/main/resources/db/migration/` |

Local Postgres runs via root `docker-compose.yml` (host port **5433**). On first volume create, `database/init/01-create-databases.sql` creates all four databases (`artwork_db`, `commission_db`, `auth_db`, `order_db`).

This folder is for **local database bootstrap only**. Schema DDL lives in each service's Flyway path (see table above). Azure Postgres is provisioned in the cloud — see [docs/ops/azure-resources.md](../docs/ops/azure-resources.md). Deploy is via `.github/workflows/azure-deploy.yml` (no separate IaC folder in the repo).

**Do not add duplicate SQL files here.** Edit migrations in each service path only.

## Reset after schema changes

```bash
docker compose down -v
docker compose up -d postgres
```

Then start each service so Flyway runs against its own database.

## Related docs

| Document | Purpose |
|----------|---------|
| [docs/database/scope.md](../docs/database/scope.md) | ERD, schema doc, local Postgres setup |
| [docs/database/schema.md](../docs/database/schema.md) | Logical schema and naming conventions |
| [artwork-service admin DB usage](../apps/artwork-service/docs/artwork-service-admin-database-usage.md) | Admin CRUD tables and queries for `artwork_db` |
| [commission-service admin DB usage](../apps/commission-service/docs/commission-service-admin-database-usage.md) | Admin inbox tables and queries for `commission_db` |
