# Ops scope

**Team role:** Cloud Deployment — Nikitha Kommidi, Jasmeen Garcha

| File | Purpose |
|------|---------|
| [repo-structure.md](repo-structure.md) | Monorepo layout |
| [branching.md](branching.md) | Git branching / commits |
| [azure-resources.md](azure-resources.md) | Azure resource plan |
| [local-setup.md](local-setup.md) | Local Docker + run |
| [env-local.md](env-local.md) | Local / Azure dev env vars |
| [env-production.md](env-production.md) | Production env + Key Vault names |
| [env-production-checklist.md](env-production-checklist.md) | First-deploy checklist |
| [deploy-handoff.md](deploy-handoff.md) | Prod ops narrative |
| [image-delivery.md](image-delivery.md) | Blob-only image policy |
| [blob-setup.md](blob-setup.md) | Blob containers + local keys |
| [api-gateway.md](api-gateway.md) | Gateway structure |
| [artwork-service.md](artwork-service.md) | Artwork service |
| [commission-service.md](commission-service.md) | Commission service |
| [auth-service.md](auth-service.md) | Auth service |
| [order-service.md](order-service.md) | Order service |
| [frontend.md](frontend.md) | Frontend structure |

**Six deployables:** frontend, api-gateway, artwork-service, commission-service, auth-service, order-service.

CI/CD: `.github/workflows/` (`frontend-ci.yml`, `backend-ci.yml`, `playwright.yml`, `azure-deploy.yml`). Local IntelliJ: committed [`.run/`](../../.run/) — see root [README.md](../../README.md). Playwright E2E runs on `develop` and `workflow_dispatch` against the **Azure Dev** gateway (optional `DEV_GATEWAY_API_URL` / `DEV_AUTH_SERVICE_URL`; never prod for mutating specs).
