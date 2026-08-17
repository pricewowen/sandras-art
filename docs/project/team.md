# Team & Tech Stack — Sandra Armstrong

**Course:** PROJ-309-SDB (Spring Capstone)  
**Client:** Sandra Armstrong (via **Erin Gates**)  
**Repo:** `sandras-art` monorepo on GitHub · branch `develop` for integration

---

## Team roles

| Person | Primary role | Owns |
|--------|--------------|------|
| **Owen** | PM, client liaison, frontend (backend assistance) | Jira & ceremonies, **all email to Erin**, shared folders, **initial GitHub repo** (PROJ-44), `apps/frontend` (Next.js) |
| **Shiyun** | Backend & architecture | Microservice boundaries (C4), MVP API contracts + Postman, springdoc/Swagger, auth ADR, NFRs, sample seed data |
| **Anagha** | Frontend assistance, backend assistance | Frontend support on `apps/frontend`, backend support on Spring services |
| **Jasmeen** | Database | ERD, schema v0.1, Docker Postgres (4 DBs), per-service Flyway, [team working agreement](working-agreement.md) |
| **Nikitha** | DevOps & cloud | API gateway, monorepo layout, Azure planning, CI workflows, merge scaffolds on `develop` |

### Epic leads

| Epic | Lead |
|------|------|
| E1 — Client discovery & team setup | Owen |
| E2 — Prototypes & frontend | **Owen** (lead; Anagha assistance) |
| E3 — Architecture & API planning | Shiyun |
| E4 — Database & local Postgres | Jasmeen |
| E5 — Monorepo, CI & Azure | Nikitha |

**Sync:** Wednesdays (online) and Fridays (in-person)

---

## Sprint cadence

Five chained sprints (Sprint 2 is **3 weeks**; Sprints 3–4 are **2 weeks** each; Sprint 5 runs **Jul 24–31**). See [milestones.md](milestones.md) for phase detail.

| Sprint | Dates | Focus |
|--------|-------|-------|
| Sprint 1 | May 22 – June 5, 2026 | Discovery, monorepo setup, prototypes, architecture docs, Azure planning |
| Sprint 2 | June 5 – June 26, 2026 | Core build — portfolio API, commission form, JWT, Azure dev |
| Sprint 3 | June 26 – July 10, 2026 | Admin panel — artwork CRUD UI, commission inbox |
| Sprint 4 | July 10 – July 24, 2026 | RFP completion, production deploy, customer accounts |
| Sprint 5 | July 24 – July 31, 2026 | Client handover, presentations, final submission — **complete** |

**Course submission deadline:** **July 31, 2026** *(Sprint 5 — technical review + final deliverables)*.

**Course presentations** *(not sprint scope extensions)*:

| Milestone | Date |
|-----------|------|
| Design review presentation | **Jun 26, 2026** *(Sprint 2 close)* |
| Technical review presentation | **TBD** *(confirm with instructor)* |
| Final submission | **Jul 31, 2026** |

Task tracking and sprint board: Jira (PROJ board). Detailed Jira specs live in the CAPSTONE sibling `agent/` folder *(outside this repo)*.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 16, TypeScript, Tailwind, App Router |
| **Backend** | Java 21, Spring Boot 3.5 — separate services (not one monolith) |
| **API** | REST via **API gateway** (port 8082) for Postman/BFF upstream; browser uses Next same-origin BFF `/api/v1`; internal services on 8080/8081/8083/8084 |
| **API docs** | `docs/api/contract.md`, Postman collection, springdoc per service |
| **Database** | PostgreSQL — **database-per-service** (`artwork_db`, `commission_db`, `auth_db`, `order_db`), Flyway per app |
| **Local dev** | Terminal: `docker compose up -d postgres`; IntelliJ `.run/` (**Start All Services**); root `pom.xml` Maven reactor; Project SDK Java 21 |
| **Hosting** | Microsoft Azure Canada Central (App Services: frontend + gateway + artwork, commission, auth, order; Postgres flexible server; Blob in artwork-service) |
| **Email** | Gmail SMTP (`GMAIL_USERNAME` / `GMAIL_APP_PASSWORD`) |
| **Payments** | Stripe (`StripePaymentAdapter` when secret key set; `LoggingPaymentAdapter` stub otherwise) |
| **CI/CD** | GitHub Actions (`backend-ci.yml`, `frontend-ci.yml`, `azure-deploy.yml` on push to `develop`) |
| **PM / docs** | Jira, shared Drive/Teams folders, Markdown in `docs/` |

---

## Monorepo layout

```text
sandras-art/
├── apps/
│   ├── frontend/              # Next.js (Owen; Anagha assistance)
│   ├── api-gateway/           # Spring Cloud Gateway (Nikitha)
│   ├── artwork-service/       # Portfolio + blob (Shiyun; Owen / Anagha assistance)
│   ├── commission-service/    # Commissions (Shiyun; Owen / Anagha assistance)
│   ├── auth-service/          # JWT login/register (Shiyun; Owen / Anagha assistance)
│   └── order-service/         # Orders (Shiyun; Nikitha deploy)
├── libs/common-security/
├── database/                  # Docker init + DB docs
├── .run/                      # IntelliJ run configurations
├── docs/
│   ├── api/
│   ├── architecture/
│   ├── client/
│   ├── handover/
│   ├── database/
│   ├── design/
│   ├── ops/
│   └── project/
```

---

## Who to ask

| Topic | Ask |
|-------|-----|
| Erin / Sandra / MVP scope email | **Owen** |
| UI, prototypes, frontend | **Owen** (Anagha assistance) |
| API design, Spring code patterns | **Shiyun** (Owen / Anagha assistance) |
| Schema, migrations, local DB | **Jasmeen** — per-service Flyway (see [database/README.md](../../database/README.md)) |
| Repo, CI, Azure portal | **Nikitha** (repo creation day one: **Owen**) |
