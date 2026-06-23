# Architecture scope

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)

| File | Status |
|------|--------|
| [adr-auth.md](adr-auth.md) | Accepted (PROJ-31) — JWT via `auth-service` |
| [sandra-art-c4-microservices-v3.svg](sandra-art-c4-microservices-v3.svg) | C4 context diagram (PROJ-28) |
| [cms-decision.md](cms-decision.md) | Accepted (PROJ-8) |
| [nfr.md](nfr.md) | Complete (PROJ-34) |

## Implemented architecture (2026-06)

The C4 and ERD diagrams match the current codebase:

| Component | Status |
|-----------|--------|
| API Gateway (`apps/api-gateway`) | Implemented — port 8082 |
| Artwork service | Implemented — `artwork_db`, blob in-service |
| Commission service | Implemented — `commission_db`, notification adapter |
| Auth service | Implemented — `auth_db`, JWT issuance |
| File storage microservice | **Not built** — blob handled by artwork-service |
| Notification microservice | **Not built** — adapter in commission-service |

Public API: `http://localhost:8082/api/v1` (gateway). See [mvp-api-contract.md](../api/mvp-api-contract.md).
