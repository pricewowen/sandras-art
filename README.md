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
│   └── auth-service/          # Admin JWT login (:8083)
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
└── docker-compose.yml         # Local PostgreSQL (3 databases, port 5433)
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

Copy [`.env.example`](.env.example) to `.env` at the repo root, then start PostgreSQL (creates `artwork_db`, `commission_db`, and `auth_db`):

```bash
docker compose up -d
```

**First time or after schema split:** reset the volume so init scripts run:

```bash
docker compose down -v
docker compose up -d
```

Install the shared security library once per machine (or after `libs/common-security` changes):

```bash
cd libs/common-security
./mvnw install -DskipTests
```

Start each microservice (from repo root, use `mvnw.cmd` on Windows):

```bash
cd apps/auth-service && ./mvnw spring-boot:run
cd apps/artwork-service && ./mvnw spring-boot:run
cd apps/commission-service && ./mvnw spring-boot:run
cd apps/api-gateway && ./mvnw spring-boot:run
```

Each service runs Flyway against its own database. See [database/README.md](database/README.md).

| Service | Internal port | Swagger (direct) |
|---------|---------------|------------------|
| api-gateway | 8082 | N/A (routes only) |
| artwork-service | 8080 | http://localhost:8080/api/v1/swagger-ui.html |
| commission-service | 8081 | http://localhost:8081/api/v1/swagger-ui.html |
| auth-service | 8083 | http://localhost:8083/api/v1/swagger-ui.html |

**Public API (frontend + Postman):** `http://localhost:8082/api/v1`

---
## Authentication (JWT)

Admin login goes through the API gateway. Token is valid for 24 hours on all protected routes.

**Get a token:**

```bash
curl -s -X POST http://localhost:8082/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sandrasart.ca","password":"admin123"}'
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

- Copy [`.env.example`](.env.example) to `.env` at the repo root for `docker compose` and all Spring Boot apps
- Copy [`apps/frontend/.env.example`](apps/frontend/.env.example) to `apps/frontend/.env.local` (`NEXT_PUBLIC_API_URL` points at gateway :8082)
- Set `JWT_SECRET` once in root `.env` — shared by auth-service (sign) and other services (validate)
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

---

# Local Development

## Prerequisites
- Docker Desktop running
- Java 21+
- Maven wrapper (`mvnw`) in each service

## 1. Start Database
```bash
docker-compose up -d
```

## 2. Build Shared Library
```bash
cd libs/common-security
chmod +x mvnw && ./mvnw install -DskipTests
cd ../..
```

## 3. Start Services (each in a separate terminal)
```bash
# Terminal 1 — Auth Service (port 8083)
cd apps/auth-service
./mvnw spring-boot:run

# Terminal 2 — Artwork Service (port 8080)
cd apps/artwork-service
./mvnw spring-boot:run

# Terminal 3 — Commission Service (port 8081)
cd apps/commission-service
./mvnw spring-boot:run

# Terminal 4 — API Gateway (port 8082)
cd apps/api-gateway
./mvnw spring-boot:run
```

## 4. All traffic goes through the gateway
- Base URL: `http://localhost:8082/api/v1`
- Login: `POST /auth/login` → `{"email":"admin@sandrasart.ca","password":"admin123"}`
- Artworks: `GET /artworks`
- Commissions: `POST /commissions` (public) / `GET /commissions` (JWT required)
