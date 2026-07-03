# DevOps scope

**Team role:** Cloud Deployment - Nikitha, Jasmeen

| File | Status |
|------|--------|
| [repo-structure.md](repo-structure.md) | Monorepo layout (PROJ-33) |
| [api-gateway-structure.md](api-gateway-structure.md) | API Gateway structure note |
| [auth-service-structure.md](auth-service-structure.md) | Auth service structure note |
| [frontend-structure.md](frontend-structure.md) | Frontend folder structure note |
| [artwork-service-structure.md](artwork-service-structure.md) | Artwork service structure note |
| [commission-service-structure.md](commission-service-structure.md) | Commission service structure note |
| [infrastructure-scope.md](infrastructure-scope.md) | Infrastructure scope note |
| [branching-strategy.md](branching-strategy.md) | Complete (PROJ-45) |
| [azure-resource-plan.md](azure-resource-plan.md) | Complete (PROJ-50) |
| [azure-services-mvp.md](azure-services-mvp.md) | Azure services list |

Deployment scripts and IaC live under [`../../infra/`](../../infra/). CI/CD: `.github/workflows/` (`frontend-ci.yml`, `backend-ci.yml`, `azure-deploy.yml` on push to `develop`). Local dev: committed [`.run/`](../../.run/) — see root [README.md](../../README.md).
