**Sandra's Wood Mosaic Art**

### Capstone: PROJ-309-SDB (Spring) · Client: Sandra's Art (liaison: Erin Gates)

Custom portfolio and commission site — monorepo with Next.js frontend and Spring Boot microservices on Azure. Built by a five-person student team; not a CMS-only site.

### Goals: Increase discoverability, showcase craftsmanship, and support consistent commission inquiries.

**Team**
| Name	                   |    Role   |
Owen Price	               |    Project manager, client liaison, backend (apps/artwork-service)
Shiyun                    |    Backend & architecture (API contracts, C4, springdoc)
Anagha	                   |    Frontend & UI/UX (prototypes, apps/frontend)
Jasmeen	                  |    Database (PostgreSQL, Flyway, schema)
Nikitha Kommidi	          |    DevOps & cloud (Azure, CI, monorepo docs)

Who to ask: Erin / scope → Owen · UI → Anagha · API → Shiyun · DB → Jasmeen · Azure / CI → Nikitha

**Project links**
| Resource        | 	Link   |
Jira	             |  https://pricewowen.atlassian.net/jira/software/projects/PROJ/summary
GitHub	           |  https://github.com/pricewowen/sandras-art
Shared Drive	     | https://drive.google.com/drive/folders/16KGpjecI-UVDobFLTDII5H-uHSSBUa1y?usp=drive_link
Design prototypes	| Google Drive → Design folder (low-fi / high-fi; link when shared)
Staging site	     | TBD  add URL when deployed
Live site	        | TBD
Azure Portal	     | TBD — link to resource group doc in docs/devops/
Instagram	        | TBD
Google Business
Profile	          | TBD


**Documentation in this repo**
| Doc	                  |    Path  |
Monorepo layout	        |    docs/devops/repo-structure.md
Branching	              |    docs/devops/branching-strategy.md
MVP API contract	       |    docs/api/mvp-api-contract.md
Postman collection      |	   docs/postman/Sandras-Art-MVP.postman_collection.json
Architecture (C4)       |   	docs/architecture/
Database (ERD, schema)	 |    docs/database/
Azure plan	             |    docs/devops/azure-resources.md

Add or fix paths after those files exist on develop.

**Tech stack**
|  Layer         | 	Technology |
Frontend	          | Next.js 14+, TypeScript, Tailwind CSS (App Router)
Backend	           | Java 21, Spring Boot 3.5—separate services(artwork-service, commission-service planned)
API	               | REST /api/v1/...; contracts in docs/api/; springdoc (Swagger UI locally)
Database	          | PostgreSQL + Flyway (local via Docker Compose)
Cloud	             | Microsoft Azure (App Service, Postgres, Blob — per docs/devops/azure-resources.md)
CI	                | GitHub Actions (path-scoped per app)
Version control    |	GitHub · integration branch develop
Project management |	Jira (PROJ)

SEO, forms, and social integrations are planned deliverables — document tools in docs/ as they are chosen.

**Repository structure**

sandras-art/
├── apps/
│   ├── frontend/           # Next.js
│   ├── artwork-service/    # Spring Boot — portfolio API
│   └── commission-service/ # Spring Boot — planned
├── docs/                   # API, architecture, database, devops
├── infra/                  # Deployment (as added)
└── docker-compose.yml      # Local Postgres (when present)


**Getting started**

**Prerequisites**
Git
Node.js (LTS) — frontend
Java 21 + Maven — backend services
Docker Desktop — local PostgreSQL
Jira access (PROJ board) and shared Drive folders


**Clone and branch**
git clone https://github.com/pricewowen/sandras-art.git
cd sandras-art
git checkout develop
git pull origin develop

**Frontend (apps/frontend)**
cd apps/frontend
npm install
npm run dev
Open http://localhost:3000 (default). See app README or root docs for env vars.

**Backend (apps/artwork-service)**

# From repo root — start Postgres when docker-compose is available
docker compose up -d

cd apps/artwork-service
./mvnw spring-boot:run
API docs (local): Swagger UI when springdoc is configured (see docs/api/).

**Environment variables**

Use .env / .env.local per app; never commit secrets (.gitignore already excludes them).
Copy from .env.example when the team adds templates.

**Git workflow**

Branch from develop, not main: feature/PROJ-###-short-description
Commit message: PROJ-### Brief description
Open a pull request into develop; require one review before merge
main is protected; releases merge develop → main when ready


git checkout develop
git pull origin develop
git checkout -b feature/PROJ-48-readme-links
git add .
git commit -m "PROJ-48 Add project overview and doc links to README"
git push -u origin feature/PROJ-48-readme-links

Full rules: docs/devops/branching-strategy.md

**MVP deliverables (capstone)**
|   Deliverable	                          |        Status | 
Portfolio website with artwork content	   |     In progress  
Commission request flow	                  |     Planned      
SEO (meta, sitemap, Google Business)      |    	Planned
Social integrations	                      |     Planned
Client training / handoff	                |     Planned


**License**

Developed as a PROJ-309-SDB capstone for client delivery. Rights to the final product belong to the client. Source is proprietary — not for redistribution without client approval.
