# Sandra's Art

**Capstone:** PROJ-309-SDB (Spring)  
**Client:** Sandra Armstrong _(liaison: Erin Gates)_

Custom portfolio and commission website built with a monorepo architecture using Next.js frontend and Spring Boot microservices deployed on Azure.

Built by a five-person student team.

---

## Goals

- Increase discoverability
- Showcase craftsmanship
- Support consistent commission inquiries

---

# Team

| Name    | Role                                                              |
| ------- | ----------------------------------------------------------------- |
| Owen    | Project manager, client liaison, frontend                       |
| Shiyun  | Backend & architecture (API contracts, C4, springdoc)             |
| Anagha  | Frontend & backend (general support)                            |
| Jasmeen | Database (PostgreSQL, Flyway, schema)                             |
| Nikitha | DevOps & cloud (API gateway, Azure, CI)                           |

### Contact Reference

- Client / frontend → Owen
- General frontend & backend → Anagha
- API → Shiyun
- DB → Jasmeen
- Azure / CI → Nikitha

---

# Project Links

| Resource                | Link                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------- |
| Jira                    | https://pricewowen.atlassian.net/jira/software/projects/PROJ/summary                    |
| GitHub                  | https://github.com/pricewowen/sandras-art                                               |
| Shared Drive            | https://drive.google.com/drive/folders/16KGpjecI-UVDobFLTDII5H-uHSSBUa1y?usp=drive_link |
| Dev Site (Frontend)     | https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net      |
| Dev API (Gateway)       | https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1 |
| Dev Artwork Service     | https://sandras-art-dev-artwork-hwf2fpggehgwhmg7.canadacentral-01.azurewebsites.net     |
| Dev Commission Service  | https://sandras-art-dev-commission-cmbwadasd2aqgbdh.canadacentral-01.azurewebsites.net    |
| Dev Auth Service        | https://sandras-art-dev-auth-bdfhb9bcdqb0d5ad.canadacentral-01.azurewebsites.net          |
| Azure Portal (dev RG)   | https://portal.azure.com/#@sait.ca/resource/subscriptions/b99788b2-2271-4f67-a49a-666ae895568b/resourceGroups/sandras-art-dev-rg |
| Azure Storage (dev)     | https://portal.azure.com/#@sait.ca/resource/subscriptions/b99788b2-2271-4f67-a49a-666ae895568b/resourceGroups/sandras-art-dev-rg/providers/Microsoft.Storage/storageAccounts/sandraartdevstorage/overview |
| Live Site               | TBD (production)                                                                        |
| Instagram               | TBD                                                                                     |
| Google Business Profile | TBD                                                                                     |

---

# Documentation

Full index: [`docs/docs-index.md`](docs/docs-index.md)

| Document                | Path                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Monorepo layout         | [`docs/devops/repo-structure.md`](docs/devops/repo-structure.md)                           |
| Branching strategy      | [`docs/devops/branching-strategy.md`](docs/devops/branching-strategy.md)                   |
| MVP API contract        | [`docs/api/mvp-api-contract.md`](docs/api/mvp-api-contract.md)                             |
| Postman collection      | [`docs/postman/Sandras-Art-MVP.postman_collection.json`](docs/postman/Sandras-Art-MVP.postman_collection.json) |
| Architecture (C4, ADRs) | [`docs/architecture/architecture-scope.md`](docs/architecture/architecture-scope.md)       |
| Design & UX             | [`docs/design/design-scope.md`](docs/design/design-scope.md)                               |
| Client handoff docs     | [`docs/client/README.md`](docs/client/README.md)                                           |
| Database (ERD, schema)  | [`docs/database/database-scope.md`](docs/database/database-scope.md)                       |
| Admin DB usage          | [`artwork-service`](apps/artwork-service/docs/artwork-service-admin-database-usage.md) · [`commission-service`](apps/commission-service/docs/commission-service-admin-database-usage.md) |
| Capstone milestones     | [`docs/project/capstone-milestones.md`](docs/project/capstone-milestones.md) _(team verified)_ |
| Project coordination    | [`docs/project/project-coordination-scope.md`](docs/project/project-coordination-scope.md) |
| Team & tech stack       | [`docs/project/team-and-tech-stack.md`](docs/project/team-and-tech-stack.md)               |
| Azure plan              | [`docs/devops/azure-resource-plan.md`](docs/devops/azure-resource-plan.md)                 |
| **AI agent onboarding** | [`agents/README.md`](agents/README.md) · [`AGENTS.md`](AGENTS.md) |

---

# Tech Stack

| Layer              | Technology                                         |
| ------------------ | -------------------------------------------------- |
| Frontend           | Next.js 16, TypeScript, Tailwind CSS (App Router) |
| Backend            | Java 21, Spring Boot 3.5                           |
| API                | REST (`/api/v1/...`) via Spring Cloud Gateway (:8082) |
| Database           | PostgreSQL — database-per-service + Flyway per app      |
| Cloud              | Microsoft Azure                                    |
| CI/CD              | GitHub Actions                                     |
| Version Control    | GitHub (`develop` integration branch)              |
| Project Management | Jira (PROJ)                                        |

SEO, forms, and social integrations are planned deliverables and will be documented in `docs/`.

---

# Repository Structure

```text
sandras-art/
├── apps/
│   ├── frontend/              # Next.js
│   ├── api-gateway/           # Spring Cloud Gateway (public API :8082)
│   ├── artwork-service/       # Portfolio API + blob storage (:8080)
│   ├── commission-service/    # Commission API (:8081)
│   ├── auth-service/          # JWT login/register, admin + customer auth (:8083)
│   └── order-service/         # Shop orders API (:8084)
├── libs/
│   └── common-security/       # Shared JWT validation library
├── database/                  # Docker init scripts + per-service DB docs
├── docs/
│   ├── api/                   # Contracts, Postman
│   ├── architecture/          # C4, ADRs
│   ├── database/              # ERD, schema
│   ├── design/                # Site map, tokens
│   ├── devops/                # Repo layout, Azure, branching
│   └── project/               # Milestones, PM
├── infra/                     # Azure / IaC (placeholder)
├── agents/                    # AI assistant onboarding & best practices
├── .run/                      # Shared IntelliJ run configurations (see Local Development)
└── docker-compose.yml         # Local PostgreSQL (4 databases, port 5433)
```

---

# Getting Started

## Prerequisites

- Git
- **IntelliJ IDEA** (Ultimate recommended — Java + JavaScript/npm support)
- **Docker Desktop** — must be installed and **running before you start the app**
- Node.js 20 LTS — [nodejs.org](https://nodejs.org)
- Java 21 (Maven wrapper included in each service; use Java 21 in IntelliJ if possible)
- Jira access (PROJ board)

---

## Clone Repository

```bash
git clone https://github.com/pricewowen/sandras-art.git
cd sandras-art
git checkout develop
git pull origin develop
```

---

# Local Development (IntelliJ)

This is the recommended way to run the full stack locally. Open the repo root (`sandras-art/`) as an IntelliJ project — do not open a single `apps/*` folder on its own.

## Before you run anything

1. **Start Docker Desktop** and wait until it is fully running (whale icon steady in the system tray).
2. Complete the **one-time setup** below if you have not already.
3. **Start Postgres in a terminal** from the repo root (see [Daily workflow](#daily-workflow)) — IntelliJ run configs do **not** start Docker for you.

## One-time setup

### 1. Environment files

Copy [`.env.example`](.env.example) to `.env` at the **repo root** (used by Docker and all Spring Boot apps):

```bash
cp .env.example .env
```

Copy [`apps/frontend/.env.example`](apps/frontend/.env.example) to `apps/frontend/.env.local`:

```bash
cp apps/frontend/.env.example apps/frontend/.env.local
```

### 2. Frontend dependencies

In IntelliJ’s terminal (or any terminal), from the repo root:

```bash
cd apps/frontend
npm install
```

### 3. Shared security library

Install once per machine (or again after `libs/common-security` changes). From repo root you can build everything:

```bash
./apps/artwork-service/mvnw -f pom.xml install -DskipTests
```

Or install only the library:

```bash
cd libs/common-security
./mvnw install -DskipTests
```

On Windows, use `mvnw.cmd` instead of `./mvnw`.

### 4. Open the project in IntelliJ

- **File → Open** → select the `sandras-art` folder (the one that contains `docker-compose.yml`).
- **Maven:** import the **root** [`pom.xml`](pom.xml) (reactor) so all modules and `libs/common-security` resolve — not just individual `apps/*/pom.xml` files.
- Set **Project SDK** to **Java 21** under **File → Project Structure → Project** (not Java 25).

## Run configurations (`.run/` folder)

Shared run configs live in [`.run/`](.run/). After opening the project, they appear in the run dropdown (top toolbar). These files are committed in the repo — pull latest if your local configs look stale.

**Postgres is not started by IntelliJ.** Start it manually in a terminal first (see [Daily workflow](#daily-workflow)).

| Config | What it does |
|--------|----------------|
| **Start All Services** | Compound: 5 backends → api-gateway → frontend |
| **frontend** | `npm run dev` → http://localhost:3000 |
| **api-gateway** | Spring Cloud Gateway → port **8082** |
| **artwork-service** | Portfolio API → port **8080** |
| **commission-service** | Commission API → port **8081** |
| **auth-service** | JWT login/register, admin + customer auth → port **8083** |
| **order-service** | Shop orders API → port **8084** |

Each Spring Boot config runs **Build** before launch, then starts the service. No Docker steps are attached to any run config.

## Daily workflow

1. **Open Docker Desktop** and wait until it is ready.  
2. In a terminal, **cd to the repo root** (`sandras-art/`) and start Postgres:

```bash
docker compose up -d postgres
```

On Windows (PowerShell or cmd), same command from the folder that contains `docker-compose.yml`.

3. Open the project in **IntelliJ** (Project SDK = Java 21).  
4. Select **Start All Services** in the run dropdown (or run individual services).  
5. Click **Run** (green play).  
6. Wait until all Spring Boot services show as started in the **Run** or **Services** tool window (~30–60s on first run).  
7. Open **http://localhost:3000** in your browser.

To stop Postgres when you are done:

```bash
docker compose down
```

Wipe local database data and re-run init scripts (rare — only when resetting dev DB):

```bash
docker compose down -v
docker compose up -d postgres
```

### What starts automatically

| Layer | What happens |
|-------|----------------|
| **Docker** | You start Postgres manually: `docker compose up -d postgres` from repo root — port **5433**; init scripts create `artwork_db`, `commission_db`, `auth_db`, `order_db` on first volume create |
| **Spring Boot** | IntelliJ run configs start each service; **Flyway** applies migrations from `db/migration/` on startup |
| **Frontend** | Next.js dev server on port **3000**; API calls go to the gateway at `http://localhost:8082/api/v1` |

### URLs

| What | URL |
|------|-----|
| Website | http://localhost:3000 |
| Public API (frontend + Postman) | http://localhost:8082/api/v1 |
| Gateway health (direct) | http://localhost:8082/actuator/health |
| API health via gateway | http://localhost:8082/api/v1/health |
| Artwork Swagger (direct) | http://localhost:8080/api/v1/swagger-ui.html |
| Commission Swagger (direct) | http://localhost:8081/api/v1/swagger-ui.html |
| Auth Swagger (direct) | http://localhost:8083/api/v1/swagger-ui.html |
| Order Swagger (direct) | http://localhost:8084/api/v1/swagger-ui.html |

### Run a single service

| Goal | What to run |
|------|-------------|
| Full stack | Terminal: `docker compose up -d postgres` → IntelliJ **Start All Services** |
| Gateway only | **api-gateway** (no database; proxy needs upstreams for API calls) |
| One backend | Terminal: Postgres up → individual Spring Boot config |
| Frontend only | **frontend** (API calls need gateway + backends running) |

Running **api-gateway** alone is enough to verify the gateway process (`/actuator/health`). Proxy routes need the matching upstream service on `:8080` / `:8081` / `:8083` / `:8084`.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Connection refused on port 5433 | Docker Desktop not running, or Postgres not started — from repo root: `docker compose up -d postgres` |
| Password authentication failed | Root `.env` password does not match the Docker volume — `docker compose down -v` then `docker compose up -d postgres` (wipes local DB data) |
| `database "auth_db" does not exist` | Postgres volume created before init scripts — `docker compose down -v`, then `docker compose up -d postgres`, then restart Spring services |
| Spring service won’t start | Import root `pom.xml`; run `mvnw -f pom.xml install -DskipTests`; confirm Project SDK is Java 21 |
| `npm` / frontend missing in run list | Enable the **JavaScript and TypeScript** plugin; run `npm install` in `apps/frontend` |
| Port already in use | Stop the old process or change the port in that service’s `application.properties` |
| Gateway exits with code 130 | Usually IntelliJ stopped the process (compound re-run, Stop All) — not a gateway crash |
| Config fails but **Run** on `main()` works | Set Project SDK to **Java 21**; remove any old Docker **Before launch** steps in Run → Edit Configurations |
| `http://localhost:8082/` returns 404 | Normal — use `/actuator/health` or `/api/v1/...` |
| API via gateway returns 502/503 | Upstream service not running — start artwork / commission / auth / order on `:8080`–`:8084` |

See also [database/README.md](database/README.md) for database details.

---

## Authentication (JWT)

Admin login goes through the API gateway. Token is valid for 24 hours on all protected routes.

**Get a token:**

```bash
curl -s -X POST http://localhost:8082/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sandrasart.ca","password":"SandrasArt1!"}'
```

**Use the token on protected routes:**

```bash
curl http://localhost:8082/api/v1/commissions \
  -H "Authorization: Bearer <your_token_here>"
```

**Test JWT filter:**

```bash
# Without token — expect 401
curl -s -o /dev/null -w "%{http_code}" http://localhost:8082/api/v1/commissions

# With token — expect 200
curl -s -o /dev/null -w "%{http_code}" http://localhost:8082/api/v1/commissions \
  -H "Authorization: Bearer <your_token_here>"
```

Protected routes: artwork admin CRUD (future), `GET /commissions`. Public: `GET /artworks`, `POST /commissions`, `POST /auth/login`.

---

# Environment Variables

Set these up during [one-time setup](#one-time-setup):

- Copy [`.env.example`](.env.example) to `.env` at the repo root for Docker and all Spring Boot apps
- Copy [`apps/frontend/.env.example`](apps/frontend/.env.example) to `apps/frontend/.env.local` (`NEXT_PUBLIC_API_URL` points at gateway :8082)
- Set `JWT_SECRET` once in root `.env` — shared by auth-service (sign) and other services (validate)
- Never commit secrets (`.env` is gitignored)

---

# Git Workflow

## Branch Naming

```text
feature/PROJ-###-short-description
```

## Commit Format

```text
PROJ-### Brief description
```

## Example Workflow

```bash
git checkout develop
git pull origin develop
git checkout -b feature/PROJ-48-readme-update
git add .
git commit -m "PROJ-48 Add project overview and doc links to README"
git push origin feature/PROJ-48-readme-update
```

### Rules

- Long-lived **role branches** (`frontend`, `backend`, `database`, `devops-cloud`, `dev-cloud`) merge to `develop` via PR
- Branch from `develop` or your role branch
- Open PR into `develop`
- Require one review before merge
- `main` is protected

See [`docs/devops/branching-strategy.md`](docs/devops/branching-strategy.md).

---

# MVP Deliverables

| Deliverable                            | Status      |
| -------------------------------------- | ----------- |
| Portfolio website with artwork content | In Progress — public catalog wired to API |
| Commission request flow                | In Progress — public form + commission admin inbox wired |
| SEO optimization                       | Planned     |
| Social integrations                    | Planned     |
| Client training / handoff              | Planned     |

---

# License

See [LICENSE](LICENSE).

Developed as a PROJ-309-SDB capstone project for client delivery. Rights to the final product belong to the client. Source code is proprietary and not for redistribution without client approval.