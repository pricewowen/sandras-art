# Monorepo structure

**Sandra's Art** (`sandras-art`) — one Git repo, multiple deployable apps, shared documentation.

## Directory tree

```text
sandras-art/
├── apps/
│   ├── frontend/              # Next.js (Anagha)
│   ├── artwork-service/       # Spring Boot — portfolio API (Owen, Shiyun)
│   └── commission-service/    # Spring Boot — planned (Sprint 2+)
├── database/                  # README only — Flyway SQL lives in artwork-service
├── docs/
│   ├── api/                   # MVP contract, postman/ (Shiyun)
│   ├── architecture/          # C4, ADRs, NFR (Shiyun)
│   ├── database/              # ERD, schema (Jasmeen)
│   ├── design/                # Site map, tokens; Drive prototypes (Anagha)
│   ├── devops/                # This file, branching, Azure (Nikitha)
│   └── project/               # Milestones, PM notes (Owen)
├── infra/                     # Azure / IaC (Nikitha)
├── README.md
└── docker-compose.yml         # Local Postgres on host port 5433 (PROJ-35)
```

## Applications (`apps/`)

| Path | Stack | Team role(s) | Jira (examples) |
|------|-------|--------------|-----------------|
| `apps/frontend` | Next.js 14+, TypeScript, Tailwind | Frontend (UI/UX) - Anagha | PROJ-24, PROJ-25, PROJ-27 |
| `apps/artwork-service` | Java 21, Spring Boot 3.5, Flyway | Backend (API) - Owen, Shiyun | PROJ-41, PROJ-42, PROJ-43 |
| `apps/commission-service` | Same as artwork-service | Backend (API) - Owen, Shiyun; Software Architect (Database) - Jasmeen, Nikitha | Sprint 2+ (folder only) |

Each backend service uses layered packages under `com.sandrasart`: `controller`, `dto`, `entity`, `repository`, `service`.

**Not a monolith:** each `apps/*-service` folder is its own Maven project and Azure deployable.

## Documentation (`docs/`)

| Path | Team role(s) | Purpose |
|------|--------------|---------|
| `docs/api` | Backend (API) - Owen, Shiyun | `mvp-api-contract.md`, `postman/Sandras-Art-MVP.postman_collection.json` |
| `docs/architecture` | Backend (API) - Owen, Shiyun | C4 diagram, `adr-auth.md`, `cms-decision.md`, `nfr.md` |
| `docs/database` | Software Architect (Database) - Jasmeen, Nikitha | ERD, `mvp-database-schema-v0.1.md` |
| `docs/design` | Frontend (UI/UX) - Anagha | In-repo design notes; Figma/PDF on Google Drive |
| `docs/devops` | Cloud Deployment - Nikitha, Jasmeen | Repo layout, branching, Azure resources |
| `docs/project` | PM - Owen | Capstone milestones, client pointers |

Index: [docs/docs-index.md](../docs-index.md).

**Flyway migrations:** `apps/artwork-service/src/main/resources/db/migration/` only — see [database/README.md](../../database/README.md).

## Infrastructure (`infra/`)

Placeholder for Bicep/Terraform/GitHub Actions deploy assets. CI workflows will live under `.github/workflows/` (PROJ-52).

## Branching

Integration branch: **`develop`**. Role branches merge to `develop`, then `develop` to `main`. See [branching-strategy.md](branching-strategy.md) (PROJ-45).

## Related

- Root [README.md](../../README.md)
- [docs/docs-index.md](../docs-index.md)
