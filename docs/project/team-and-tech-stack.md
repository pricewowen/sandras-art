# Team & Tech Stack — Sandra's Art

**Course:** PROJ-309-SDB (Spring Capstone)  
**Client:** Sandra's Art (via **Erin Gates**)  
**Repo:** `sandras-art` monorepo on GitHub · branch `develop` for integration

---

## Team roles

| Person | Primary role | Owns |
|--------|--------------|------|
| **Owen** | PM, client liaison, backend lead | Jira & ceremonies, **all email to Erin**, shared folders, **initial GitHub repo** (PROJ-44), `apps/artwork-service` scaffold |
| **Shiyun** | Backend & architecture | Microservice boundaries (C4), MVP API contracts + Postman, springdoc/Swagger, auth ADR, NFRs, sample seed data |
| **Anagha** | UX & frontend | Low-fi → high-fi prototypes, `apps/frontend` (Next.js), placeholder routes |
| **Jasmeen** | Database | ERD, schema v0.1, Docker Postgres, Flyway migrations (apps/artwork-service/.../db/migration/), [team working agreement](team-working-agreement.md) |
| **Nikitha** | DevOps & cloud | Monorepo layout doc, Azure planning, Blob storage, path-scoped CI, merge scaffolds on `develop` |

### Epic leads

| Epic | Lead |
|------|------|
| E1 — Client discovery & team setup | Owen |
| E2 — Prototypes & frontend | Anagha |
| E3 — Architecture & API planning | Shiyun |
| **Jasmeen** | Database | ERD, schema v0.1, Docker Postgres, Flyway migrations (apps/artwork-service/.../db/migration/), [team working agreement](team-working-agreement.md) |
| E5 — Monorepo, CI & Azure | Nikitha |

**Sync:** Wednesdays (online) and Fridays (in-person)

---

## Sprint cadence

Four **2-week** sprints; each starts when the prior sprint ends (Sprint 1 is the anchor). See [capstone-milestones.md](capstone-milestones.md) for phase detail.

| Sprint | Dates | Focus |
|--------|-------|-------|
| Sprint 1 | May 22 – June 5, 2026 | Discovery, monorepo setup, prototypes, architecture docs, Azure planning |
| Sprint 2 | June 5 – June 19, 2026 | Core build — portfolio API, commission form, JWT, Azure dev |
| Sprint 3 | June 19 – July 3, 2026 | Admin panel — artwork CRUD UI, commission inbox |
| Sprint 4 *(final)* | July 3 – July 17, 2026 | RFP completion, production deploy, handover |

**Course submission deadline:** August 14, 2026 *(post-sprint — presentation and final deliverables)*.

Task tracking and sprint board: Jira (PROJ board). Detailed Jira specs live in the team `agent/` folder.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14+, TypeScript, Tailwind, App Router |
| **Backend** | Java 21, Spring Boot 3.5 — separate services (not one monolith) |
| **API** | REST, `/api/v1/...`, layered packages (controller / service / repository / entity / dto) |
| **API docs** | `docs/api/mvp-api-contract.md`, Postman collection, springdoc (Swagger UI when running locally) |
| **Database** | PostgreSQL, Flyway migrations in apps/artwork-service |
| **Local dev** | Docker Compose (Postgres), per-app run configs |
| **Hosting** | Microsoft Azure (App Service, Postgres, Blob — planned) |
| **CI** | GitHub Actions (path-scoped: `apps/frontend/**`, `apps/*-service/**`) |
| **PM / docs** | Jira, shared Drive/Teams folders, Markdown in `docs/` |

---

## Monorepo layout

```text
sandras-art/
├── apps/
│   ├── frontend/              # Next.js (Anagha)
│   ├── artwork-service/       # Spring Boot — portfolio (Owen / Shiyun)
│   └── commission-service/    # Spring Boot — planned
├── database/                  # README — Flyway path pointer
├── docs/
│   ├── api/                   # MVP contracts, Postman
│   ├── architecture/          # C4, ADRs
│   ├── database/              # ERD, schema
│   └── devops/                # Repo structure, Azure, branching
└── infra/                     # Azure / deployment (as added)
```

---

## Who to ask

| Topic | Ask |
|-------|-----|
| Erin / Sandra / MVP scope email | **Owen** |
| UI, prototypes, frontend | **Anagha** |
| API design, Spring code patterns | **Shiyun** |
| Schema, migrations, local DB | **Jasmeen** (Flyway: apps/artwork-service/src/main/resources/db/migration/) |
| Repo, CI, Azure portal | **Nikitha** (repo creation day one: **Owen**) |
