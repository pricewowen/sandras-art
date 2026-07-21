# Sandra's Art — Capstone Project

A full-stack web application for Sandra Armstrong, a Calgary-based wood mosaic artist. Built by team JASON as part of the SAIT Software Development Capstone.

**Live (Dev):** [sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net](https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net)  
**API Gateway (Dev):** [sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1](https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1)

---

## Team JASON

| Name | Role |
|---|---|
| Owen Price | PM + Frontend |
| Shiyun Li | Backend + APIs |
| Anagha Roy | Frontend + Backend |
| Jasmeen Garcha | Database + QA |
| Nikitha Kommidi | DevOps + Cloud |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14+, TypeScript, Tailwind CSS (App Router) |
| Backend | Java 21, Spring Boot 3.5.5 |
| Security | JWT (jjwt 0.12.5), BCrypt, common-security library |
| Database | PostgreSQL (database-per-service), Flyway migrations |
| Cloud | Azure App Service, Azure Blob Storage, Azure CDN |
| Email | Gmail SMTP via `noreply.sandrasart@gmail.com` |
| Payment | Helcim (pending merchant account — stub in place) |
| Build | Maven wrapper (mvnw), npm |

---

## Architecture — Microservices

All public traffic goes through the **API gateway** only. Internal services are not directly accessible from the browser.

| Service | Local Port | Database | Responsibility |
|---|---|---|---|
| api-gateway | 8082 | — | Single entry point, routes all traffic, CORS |
| auth-service | 8083 | auth_db | Login, registration, JWT, password reset, email |
| artwork-service | 8080 | artwork_db | Artwork CRUD, Azure Blob image upload, payment |
| commission-service | 8081 | commission_db | Commission form, admin review flow, email notifications |
| order-service | 8084 | order_db | Order management |
| frontend | 3000 | — | Next.js 14+ customer and admin UI |

See [docs/architecture/sandra-art-c4-microservices-v3.svg](docs/architecture/sandra-art-c4-microservices-v3.svg) for the C4 diagram.

---

## Local Development Setup

### Prerequisites

- Java 21
- Node.js 18+
- Docker Desktop
- Maven (via `mvnw`)

### 1. Environment Variables

Copy `.env.example` to `.env` at the repo root:

```bash
cp .env.example .env
```

Fill in the required values (see `.env.example` for descriptions). Key variables:

```
JWT_SECRET=<long-random-string>
GMAIL_APP_PASSWORD=<gmail-app-password>
AZURE_STORAGE_ACCOUNT_KEY=<from-azure-portal>
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on port 5433 and pgAdmin on port 5050.

### 3. Install common-security

```bash
cd libs/common-security && ./mvnw install -DskipTests && cd ../..
```

### 4. Start all services

```bash
./start-dev.sh
```

Or start each service individually:

```bash
# In separate terminals:
cd apps/api-gateway && ./mvnw spring-boot:run
cd apps/auth-service && ./mvnw spring-boot:run
cd apps/artwork-service && ./mvnw spring-boot:run
cd apps/commission-service && ./mvnw spring-boot:run
cd apps/frontend && npm run dev
```

### 5. Verify

- Frontend: http://localhost:3000
- API Gateway: http://localhost:8082/api/v1/health
- pgAdmin: http://localhost:5050

---

## Seed Credentials

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@sandrasart.ca | admin123 |
| SUPER_ADMIN | dev@sandrasart.ca | admin123 |

---

## API Documentation

All endpoints are accessed via the API gateway (`http://localhost:8082/api/v1`).

See [docs/api/mvp-api-contract.md](docs/api/mvp-api-contract.md) for the full API contract (v1.9.0).

See [docs/postman/Sandras-Art-MVP.postman_collection.json](docs/postman/Sandras-Art-MVP.postman_collection.json) for the Postman collection.

### Key Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login (admin + customer) |
| POST | `/auth/register` | Public | Customer registration |
| POST | `/auth/forgot-password` | Public | Send password reset email |
| GET | `/artworks` | Public | List artworks |
| POST | `/commissions` | Public | Submit commission request |
| GET | `/commissions/my` | CUSTOMER JWT | Customer commission history |
| GET | `/admin/users` | SUPER_ADMIN | List admin accounts |

---

## Database Migrations

Each service owns its own Flyway migrations:

| Service | Database | Migration path |
|---|---|---|
| auth-service | auth_db | `apps/auth-service/src/main/resources/db/migration/` |
| artwork-service | artwork_db | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | commission_db | `apps/commission-service/src/main/resources/db/migration/` |

> If switching branches causes Flyway checksum errors, run:
> ```sql
> UPDATE flyway_schema_history SET description = 'admin role' WHERE version = '4';
> ```

---

## Project Documentation

| Document | Description |
|---|---|
| [docs/api/mvp-api-contract.md](docs/api/mvp-api-contract.md) | Full API contract v1.9.0 |
| [docs/architecture/adr-auth.md](docs/architecture/adr-auth.md) | ADR-001: JWT authentication |
| [docs/architecture/adr-payment.md](docs/architecture/adr-payment.md) | ADR-002: Helcim payment integration |
| [docs/architecture/sandra-art-c4-microservices-v3.svg](docs/architecture/sandra-art-c4-microservices-v3.svg) | C4 microservices diagram |
| [docs/database/mvp-database-schema-v0.1.md](docs/database/mvp-database-schema-v0.1.md) | Database schema |
| [docs/postman/Sandras-Art-MVP.postman_collection.json](docs/postman/Sandras-Art-MVP.postman_collection.json) | Postman collection |

---

## Git Workflow

All backend work goes on the `backend` branch:

```bash
git checkout backend
git pull origin backend
# make changes
git add -A
git commit -m "feat: description (PROJ-XX)"
git push origin backend
```

Never commit to `main` directly. PRs are reviewed before merging.

---

*Sandra's Art · SAIT Capstone 2026 · Team JASON*
