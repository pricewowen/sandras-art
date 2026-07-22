# Infrastructure (`infra/`)

Azure deployment automation and environment templates for Sandra Armstrong.

**Status:** Placeholder for Bicep/Terraform — App Services deploy via GitHub Actions [`azure-deploy.yml`](../.github/workflows/azure-deploy.yml) on push to `develop`.

## What belongs here

| Path (planned) | Purpose |
|----------------|---------|
| `bicep/` or `terraform/` | App Service, Postgres flexible server, Blob, Key Vault |
| `scripts/` | One-off deploy helpers, env sync |
| `environments/` | `dev` / `staging` / `prod` parameter files |

## What does **not** belong here

| Location | Why |
|----------|-----|
| `database/init/` | Local Docker Postgres only — creates `artwork_db`, `commission_db`, `auth_db` |
| `apps/*/src/main/resources/db/migration/` | Per-service Flyway DDL (source of truth) |
| `.github/workflows/` | CI build/test pipelines |
| `docker-compose.yml` (repo root) | Local dev databases + pgAdmin |

## Related docs

- [docs/devops/azure-resource-plan.md](../docs/devops/azure-resource-plan.md)
- [docs/devops/infrastructure-scope.md](../docs/devops/infrastructure-scope.md)
