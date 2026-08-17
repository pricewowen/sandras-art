# Monorepo structure

**Sandra Armstrong** (`sandras-art`) — one Git repo, multiple deployable apps, shared documentation.

## Directory tree

```text
sandras-art/
├── apps/
│   ├── frontend/              # Next.js (Owen; Anagha assistance)
│   ├── api-gateway/           # Spring Cloud Gateway — public API :8082 (Nikitha)
│   ├── artwork-service/       # Portfolio API + blob storage :8080 (Shiyun; Owen / Anagha assistance)
│   ├── commission-service/    # Commission API :8081 (Shiyun; Owen / Anagha assistance)
│   ├── auth-service/          # JWT login/register, admin + customer auth :8083 (Shiyun; Owen / Anagha assistance)
│   └── order-service/         # Shop orders API :8084 (Shiyun; Owen / Anagha assistance)
├── libs/
│   ├── common-security/       # Shared JWT validation library
│   ├── common-ai/             # OpenRouter admin AI helpers
│   └── common-payment/        # Stripe Checkout helpers
├── database/                  # Docker init scripts + per-service DB docs
├── docs/
│   ├── api/                   # REST contract, Postman (Shiyun)
│   ├── architecture/          # C4, ADRs, NFR (Shiyun)
│   ├── client/                # Client-facing notes (Owen)
│   ├── handover/              # Word/Excel handover package (Owen)
│   ├── database/              # ERD, schema (Jasmeen)
│   ├── design/                # Site map (Owen; Anagha assistance)
│   ├── ops/                   # This file, branching, Azure (Nikitha)
│   ├── postman/               # Gateway collection
│   └── project/               # Milestones, PM notes (Owen)
├── .run/                      # Shared IntelliJ run configurations
├── pom.xml                    # Maven aggregator (all backend modules)
├── README.md
└── docker-compose.yml         # Local Postgres (4 DBs) on host port 5433
```

## Applications (`apps/`)

| Path | Stack | Port | Team role(s) | Jira (examples) |
|------|-------|------|--------------|-----------------|
| `apps/frontend` | Next.js 16, TypeScript, Tailwind | 3000 | Frontend — Owen (Anagha assistance) | PROJ-24, PROJ-25, PROJ-27 |
| `apps/api-gateway` | Spring Cloud Gateway 2025 | 8082 | Cloud Deployment - Nikitha | PROJ-52 |
| `apps/artwork-service` | Java 21, Spring Boot 3.5, Flyway | 8080 | Backend (API) — Shiyun (Owen / Anagha assistance) | PROJ-41, PROJ-42, PROJ-43 |
| `apps/commission-service` | Same as artwork-service | 8081 | Backend (API) — Shiyun (Owen / Anagha assistance) | PROJ-71 |
| `apps/auth-service` | Same as artwork-service | 8083 | Backend (API) — Shiyun (Owen / Anagha assistance) | PROJ-31 |
| `apps/order-service` | Same as artwork-service | 8084 | Backend (API) — Shiyun (Owen / Anagha assistance) | — |

Each backend service uses layered packages under `com.sandrasart`: `controller`, `dto`, `entity`, `repository`, `service`.

**Not a monolith:** each `apps/*` backend folder is its own Maven project and Azure deployable. The browser talks to the Next **BFF** (`NEXT_PUBLIC_API_URL=/api/v1`); the BFF and RSC talk to **api-gateway** via `INTERNAL_API_URL`.

## Shared libraries (`libs/`)

| Path | Purpose |
|------|---------|
| `libs/common-security` | JWT validation — `./mvnw install` before building services |
| `libs/common-ai` | OpenRouter admin AI |
| `libs/common-payment` | Stripe Checkout session helpers |

## Documentation (`docs/`)

| Path | Team role(s) | Purpose |
|------|--------------|---------|
| `docs/api` | Backend — Shiyun | `contract.md`, Postman collection |
| `docs/architecture` | Backend — Shiyun | C4, ADRs, NFR |
| `docs/client` | PM — Owen | Client-facing feature/payments notes |
| `docs/handover` | PM — Owen | Word/Excel handover package |
| `docs/database` | Database — Jasmeen, Nikitha | ERD, `schema.md` |
| `docs/design` | Frontend — Owen | Site map notes |
| `docs/ops` | Cloud — Nikitha, Jasmeen | Repo layout, branching, Azure, env |
| `docs/project` | PM — Owen | Capstone milestones, team docs |

Index: [docs/README.md](../README.md).

## Flyway migrations (per service)

Each microservice owns its database and migrations. See [database/README.md](../../database/README.md).

| Service | Database | Migration path |
|---------|----------|----------------|
| artwork-service | `artwork_db` | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | `commission_db` | `apps/commission-service/src/main/resources/db/migration/` |
| auth-service | `auth_db` | `apps/auth-service/src/main/resources/db/migration/` |
| order-service | `order_db` | `apps/order-service/src/main/resources/db/migration/` |

## Azure deploy

App Services deploy via GitHub Actions [`.github/workflows/azure-deploy.yml`](../../.github/workflows/azure-deploy.yml). Resource plan: [azure-resources.md](azure-resources.md). There is no separate IaC folder in the repo.

## IntelliJ run configs (`.run/`)

Committed under [`.run/`](../../.run/). Postgres is started **manually in a terminal** — not by IntelliJ. Full workflow: root [README.md](../../README.md) → Local Development.

| File | Purpose |
|------|---------|
| `artwork-service.run.xml` | Build + run artwork-service |
| `auth-service.run.xml` | Build + run auth-service |
| `commission-service.run.xml` | Build + run commission-service |
| `order-service.run.xml` | Build + run order-service |
| `api-gateway.run.xml` | Build + run api-gateway |
| `frontend.run.xml` | `npm run dev` |
| `Start All Services.run.xml` | Compound: backends → gateway → frontend |

**Terminal (repo root), before any Spring Boot run:**

```bash
docker compose up -d postgres
```

## Branching

Integration branch: **`develop`**. Role branches merge to `develop`, then `develop` to `main`. See [branching.md](branching.md) (PROJ-45).

## Related

- Root [README.md](../../README.md)
- [docs/README.md](../README.md)
