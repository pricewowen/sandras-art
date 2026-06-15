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
| Owen    | Project manager, client liaison, backend (`apps/artwork-service`) |
| Shiyun  | Backend & architecture (API contracts, C4, springdoc)             |
| Anagha  | Frontend & UI/UX (prototypes, `apps/frontend`)                    |
| Jasmeen | Database (PostgreSQL, Flyway, schema)                             |
| Nikitha | DevOps & cloud (Azure, CI, monorepo docs)                         |

### Contact Reference

- Erin / scope → Owen
- UI → Anagha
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
| Design Prototypes       | Google Drive → Design folder                                                            |
| Staging Site            | TBD                                                                                     |
| Live Site               | TBD                                                                                     |
| Azure Portal            | TBD                                                                                     |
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
| Database (ERD, schema)  | [`docs/database/database-scope.md`](docs/database/database-scope.md)                       |
| Capstone milestones     | [`docs/project/capstone-milestones.md`](docs/project/capstone-milestones.md) _(team verified)_ |
| Project coordination    | [`docs/project/project-coordination-scope.md`](docs/project/project-coordination-scope.md) |
| Team & tech stack       | [`docs/project/team-and-tech-stack.md`](docs/project/team-and-tech-stack.md)               |
| Azure plan              | [`docs/devops/azure-resource-plan.md`](docs/devops/azure-resource-plan.md)                 |

---

# Tech Stack

| Layer              | Technology                                         |
| ------------------ | -------------------------------------------------- |
| Frontend           | Next.js 14+, TypeScript, Tailwind CSS (App Router) |
| Backend            | Java 21, Spring Boot 3.5                           |
| API                | REST (`/api/v1/...`) + springdoc                   |
| Database           | PostgreSQL + Flyway                                |
| Cloud              | Microsoft Azure                                    |
| CI/CD              | GitHub Actions                                     |
| Version Control    | GitHub (`develop` integration branch)              |
| Project Management | Jira (PROJ)                                        |

SEO, forms, and social integrations are planned deliverables and will be documented in `docs/`.

---

# Repository Structure

sandras-art/
â”œâ”€â”€ apps/
â”‚   â”œâ”€â”€ frontend/              # Next.js
â”‚   â”œâ”€â”€ artwork-service/       # Spring Boot â€” portfolio API (Flyway migrations here)
â”‚   â””â”€â”€ commission-service/    # Spring Boot â€” planned
â”œâ”€â”€ database/                  # README only â€” points to artwork-service Flyway path
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ api/                   # Contracts, Postman
â”‚   â”œâ”€â”€ architecture/          # C4, ADRs
â”‚   â”œâ”€â”€ database/              # ERD, schema
â”‚   â”œâ”€â”€ design/                # Site map, tokens
â”‚   â”œâ”€â”€ devops/                # Repo layout, Azure, branching
â”‚   â””â”€â”€ project/               # Milestones, PM
â”œâ”€â”€ infra/                     # Azure / IaC (placeholder)
â””â”€â”€ docker-compose.yml         # Local PostgreSQL (host port 5433)
```

---

# Getting Started

## Prerequisites

- Git
- Node.js (LTS)
- Java 21 (Maven wrapper included in `apps/artwork-service`)
- Docker Desktop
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



# Frontend Setup

## Prerequisites
- Node.js LTS (v18 or higher) — download from [nodejs.org](https://nodejs.org)
- Git
- Access to the repo (`git clone` or already cloned)

## Steps

1. Make sure you are on the `develop` branch:
```bash
git checkout develop
git pull origin develop
```

2. Navigate to the frontend folder:
```bash
cd apps/frontend
```

3. Install dependencies:
```bash
npm install
```

4. Copy the environment file:
```bash
cp .env.example .env.local
```

5. Start the development server:
```bash
npm run dev
```

6. Open in your browser:


```text
http://localhost:3000
```
## Expected Result
The Sandra's Art website should load in your browser. If you see the homepage, setup is complete.

## Troubleshooting

| Issue | Fix |
|---|---|
| `npm install` fails | Make sure Node.js v18+ is installed |
| Port 3000 already in use | Run `npm run dev -- --port 3001` |
| Page not loading | Check terminal for errors |

---

# Backend Setup

Copy [`.env.example`](.env.example) to `.env` at the repo root, then start PostgreSQL:

```bash
docker compose up -d
```

Run backend service (loads `POSTGRES_*` from the repo-root `.env` when you run from `apps/artwork-service`):

```bash
cd apps/artwork-service
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd` instead of `./mvnw`.

Flyway runs automatically on startup from `apps/artwork-service/src/main/resources/db/migration/` (`V1__init_schema.sql`, `V2__seed_data.sql`). See [database/README.md](database/README.md).


- Health: http://localhost:8080/api/v1/health
- Swagger UI: http://localhost:8080/api/v1/swagger-ui.html

---
## Commission Service Setup

Run commission service on port 8081 (requires artwork-service DB to be running first):

```bash
cd apps/commission-service
./mvnw spring-boot:run
```

- Commission Service: http://localhost:8081/api/v1
- Health: http://localhost:8081/api/v1/health
- Swagger UI: http://localhost:8081/api/v1/swagger-ui.html

> Note: commission-service shares the same PostgreSQL database as artwork-service. Start `docker compose up -d` and artwork-service first before starting commission-service.

---
## Authentication (JWT)

Admin login endpoint returns a Bearer token valid for 24 hours.

**Get a token:**

```bash
curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sandrasart.ca","password":"admin123"}'
```

**Use the token on protected routes:**

```bash
curl http://localhost:8080/api/v1/commissions \
  -H "Authorization: Bearer <your_token_here>"
```

**Test JWT filter:**

```bash
# Without token — expect 401
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/v1/commissions

# With token — expect 200
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/v1/commissions \
  -H "Authorization: Bearer <your_token_here>"
```

Protected routes: all routes except `/health`, `/artworks`, `/artworks/**`, `/auth/login`, and Swagger UI.
---

# Environment Variables

- Copy [`.env.example`](.env.example) to `.env` at the repo root for `docker compose` and `apps/artwork-service` (Spring imports `../../.env` automatically)
- You can still override `POSTGRES_*` via shell or IDE env vars if needed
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

git checkout -b feature/PROJ-48-readme-links

git add .
git commit -m "PROJ-48 Add project overview and doc links to README"

git push -u origin feature/PROJ-48-readme-links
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
| Portfolio website with artwork content | In Progress |
| Commission request flow                | Planned     |
| SEO optimization                       | Planned     |
| Social integrations                    | Planned     |
| Client training / handoff              | Planned     |

---

# License

See [LICENSE](LICENSE).

Developed as a PROJ-309-SDB capstone project for client delivery. Rights to the final product belong to the client. Source code is proprietary and not for redistribution without client approval.
