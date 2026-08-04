# Sandra Armstrong — Capstone Project

A full-stack web application for Sandra Armstrong, a Calgary-based wood mosaic artist. Built by team JASON as part of the SAIT Software Development Capstone.

**Live (Dev):** [sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net](https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net)  
**API Gateway (Dev):** [sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1](https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1)

**Live (Prod):** [sandras-art-prod-frontend-f2fpadbqdahbd0e9.canadacentral-01.azurewebsites.net](https://sandras-art-prod-frontend-f2fpadbqdahbd0e9.canadacentral-01.azurewebsites.net)

### Environments (Azure App Services)

The team runs **three** Azure environments: **Dev**, **Staging**, and **Prod**.

| Env | Frontend | Gateway | Other services | Git trigger |
|---|---|---|---|---|
| Dev | `sandras-art-dev-frontend` | `sandras-art-dev-gateway` | `sandras-art-dev-{artwork,commission,auth,order}` | Push to `develop` |
| Staging | `sandras-art-staging-frontend` | `sandras-art-staging-gateway` | `sandras-art-staging-*` | Push to `develop` (same JAR/build wave as Dev; frontend rebuilt for staging gateway) |
| Prod | `sandras-art-prod-frontend` | `sandras-art-prod-gateway` | `sandras-art-prod-*` | Push to `main` |

Browser API traffic goes through the Next.js same-origin BFF (`/api/v1`); the BFF and RSC call the **gateway** `…/api/v1` via `INTERNAL_API_URL`. Staging/prod builds bake `NEXT_PUBLIC_API_URL=/api/v1` and set `INTERNAL_API_URL` from GitHub Actions gateway vars (see [httponly-bff.md](docs/ops/httponly-bff.md) and [prod deploy handoff](docs/ops/deploy-handoff.md)).

**Ops docs:** [production env vars](docs/ops/env-production.md) · [prod deploy handoff](docs/ops/deploy-handoff.md) · [image delivery (Blob only)](docs/ops/image-delivery.md) · [docs index](docs/README.md)

---

## What’s in the product

| Area | Status |
|---|---|
| Public site (home, about, contact, portfolio, shop) | Wired to the real API via the gateway |
| Commission request form | Multi-step form + reference upload + Terms/Privacy checkbox |
| Customer accounts | Sign-up / sign-in, profile, commissions, orders, offer pay |
| Admin desk | Dashboard, listings/works CMS, commissions inbox, orders, users (super admin) |
| Stripe Checkout | Shop purchase + commission full-offer pay (`APP_PAYMENTS_ALLOW_STUB=true` when Stripe key blank locally) |
| Instagram home feed | Live Graph feed when Studio Instagram token is in Key Vault |
| SEO | Metadata, Open Graph, Twitter cards, sitemap, robots, canonicals |
| Admin AI assist | OpenRouter via Studio settings (Key Vault) when desk AI is enabled |
| Email | Gmail SMTP (password reset, commission and order notices) |

See [`agents/implementation-status.md`](agents/implementation-status.md) for the full wired-vs-missing matrix.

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
| Frontend | Next.js 16, TypeScript, Tailwind CSS (App Router) |
| Backend | Java 21, Spring Boot 3.5.x |
| Security | JWT (jjwt), BCrypt, `libs/common-security` |
| Database | PostgreSQL (database-per-service), Flyway migrations |
| Cloud | Azure App Service (Dev + Staging + Prod), Azure Blob Storage, Azure Key Vault |
| Email | Gmail SMTP via `noreply.sandrasart@gmail.com` |
| Payment | Stripe Checkout when `STRIPE_SECRET_KEY` is set; logging stub only when `APP_PAYMENTS_ALLOW_STUB=true` and key blank |
| AI | OpenRouter via `libs/common-ai` (Studio settings) |
| Build | Maven wrapper (`mvnw`), npm |

## Repository Structure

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
│   ├── common-security/       # Shared JWT validation library
│   ├── common-ai/             # Shared OpenRouter client + AI settings fetch
│   └── common-payment/        # Shared Stripe Checkout session helper
├── database/                  # Docker init scripts + per-service DB docs
├── docs/
│   ├── api/                   # REST contract, Postman
│   ├── architecture/          # C4, ADRs
│   ├── handover/              # Client-facing handoff
│   ├── database/              # ERD, schema
│   ├── design/                # Site map
│   ├── ops/                   # Repo layout, Azure, branching, env
│   ├── postman/               # Gateway collection
│   └── project/               # Milestones, PM
├── agents/                    # AI assistant onboarding & best practices
├── .run/                      # Shared IntelliJ run configurations (see Local Development)
└── docker-compose.yml         # Local PostgreSQL (4 databases, port 5433)
```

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
| frontend | 3000 | — | Next.js 16 customer and admin UI |

See [docs/architecture/c4.svg](docs/architecture/c4.svg) for the C4 diagram.

---

## Local Development Setup

### Prerequisites

- Java 21
- Node.js 22 LTS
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
INTERNAL_SERVICE_SECRET=<shared-secret-for-internal-calls>
GMAIL_APP_PASSWORD=<gmail-app-password>
AZURE_STORAGE_ACCOUNT_KEY=<from-azure-portal>
AZURE_KEY_VAULT_URI=<https://your-dev-vault.vault.azure.net/>
```

For Studio AI/Instagram secrets: `az login`, grant Key Vault Secrets User/Officer, then paste keys in Desk → Studio settings (not into `.env`).
### 2. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on port 5433 and pgAdmin on port 5050.

### 3. Install shared libraries
On Windows, use `mvnw.cmd` instead of `./mvnw`.

```bash
cd libs/common-security && ./mvnw install -DskipTests && cd ../..
cd libs/common-ai && ./mvnw install -DskipTests && cd ../..
cd libs/common-payment && ./mvnw install -DskipTests && cd ../..
```

### 4. Open the project in IntelliJ

- **File → Open** → select the `sandras-art` folder (the one that contains `docker-compose.yml`).
- **Maven:** import the **root** [`pom.xml`](pom.xml) (reactor) so all modules and `libs/common-security` / `libs/common-ai` / `libs/common-payment` resolve — not just individual `apps/*/pom.xml` files.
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
2. In a terminal at the repo root (`sandras-art/`), start Postgres only:

```bash
docker compose up -d postgres
```

3. In IntelliJ, run **Start All Services** (or individual configs from [`.run/`](.run/)).

On Windows, use `mvnw.cmd` if you start a service from a terminal instead of IntelliJ. First-time or after pulling lib changes, install shared libs once (see [Install shared libraries](#3-install-shared-libraries) above).

### What starts automatically

| Layer | What happens |
|-------|----------------|
| **Docker** | You start Postgres manually: `docker compose up -d postgres` from repo root — port **5433**; init scripts create `artwork_db`, `commission_db`, `auth_db`, `order_db` on first volume create |
| **Spring Boot** | IntelliJ run configs start each service; **Flyway** applies migrations from `db/migration/` on startup |
| **Frontend** | Next.js dev server on port **3000**; browser API calls go to same-origin BFF `http://localhost:3000/api/v1` (upstream gateway via `INTERNAL_API_URL`) |

### URLs

| What | URL |
|------|-----|
| Website | http://localhost:3000 |
| Browser API (Next BFF) | http://localhost:3000/api/v1 |
| Public API (gateway / Postman / RSC upstream) | http://localhost:8082/api/v1 |
| Gateway health (direct) | http://localhost:8082/actuator/health |
| API health via gateway | http://localhost:8082/api/v1/health |
| Artwork Swagger (direct) | http://localhost:8080/api/v1/swagger-ui.html — requires `APP_SWAGGER_ENABLED=true` |
| Commission Swagger (direct) | http://localhost:8081/api/v1/swagger-ui.html — requires `APP_SWAGGER_ENABLED=true` |
| Auth Swagger (direct) | http://localhost:8083/api/v1/swagger-ui.html — requires `APP_SWAGGER_ENABLED=true` |
| Order Swagger (direct) | http://localhost:8084/api/v1/swagger-ui.html — requires `APP_SWAGGER_ENABLED=true` |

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

## Seed Accounts

Local Flyway seeds create these logins. **Passwords are not documented in markdown** — see auth-service Flyway seed migrations (or ask a teammate).

| Role | Email |
|---|---|
| ADMIN | admin@sandrasart.ca |
| SUPER_ADMIN | dev@sandrasart.ca |
| ADMIN | maya.chen@sandrasart.ca |
| ADMIN | noah.patel@sandrasart.ca |
| ADMIN | elise.morgan@sandrasart.ca |
| CUSTOMER | ava.reed@example.com |
| CUSTOMER | marcus.cole@example.com |
| CUSTOMER | nora.kim@example.com |
| CUSTOMER | ethan.cole@example.com |
| CUSTOMER | sofia.reyes@example.com |
| CUSTOMER | daniel.hart@example.com |

> Super admin display name is **Jordan Hale** (login email remains `dev@sandrasart.ca`). Staff phones use the site mask `(XXX) XXX-XXXX`. Demo customers have matching auth + order + commission history; advanced rows are claimed by real staff.

---

## API Documentation

All **gateway** endpoints are at `http://localhost:8082/api/v1` (Postman, RSC, BFF upstream). The browser uses same-origin `http://localhost:3000/api/v1` (see [httponly-bff.md](docs/ops/httponly-bff.md)).

See [docs/api/contract.md](docs/api/contract.md) for the full API contract (v2.0.0).

See [docs/postman/collection.json](docs/postman/collection.json) for the Postman collection.

### Key Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login (admin + customer) |
| POST | `/auth/register` | Public | Customer registration |
| POST | `/auth/forgot-password` | Public | Send password reset email |
| GET | `/artworks` | Public | List artworks |
| POST | `/commissions` | Public | Submit commission request |
| GET | `/commissions/my` | CUSTOMER / ADMIN / SUPER_ADMIN JWT | Commission history for authenticated email |
| GET | `/admin/users` | SUPER_ADMIN | List admin accounts |

---

## Database Migrations

Each service owns its own Flyway migrations:

| Service | Database | Migration path |
|---|---|---|
| auth-service | auth_db | `apps/auth-service/src/main/resources/db/migration/` |
| artwork-service | artwork_db | `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | commission_db | `apps/commission-service/src/main/resources/db/migration/` |
| order-service | order_db | `apps/order-service/src/main/resources/db/migration/` |

**Never edit applied `V*.sql` files** and never hand-patch `flyway_schema_history` on shared or Azure databases. If switching branches causes Flyway checksum errors locally, follow [docs/ops/local-setup.md](docs/ops/local-setup.md) (Flyway repair or recreate the local volume with `docker compose down -v` then `up -d postgres`). Schema changes always land as a **new** versioned migration.

---

## Project Documentation

| Document | Description |
|---|---|
| [docs/api/contract.md](docs/api/contract.md) | Full API contract v2.0.0 |
| [docs/architecture/adr-auth.md](docs/architecture/adr-auth.md) | ADR-001: JWT authentication |
| [docs/architecture/adr-payment.md](docs/architecture/adr-payment.md) | ADR-002: Stripe payment integration |
| [docs/architecture/c4.svg](docs/architecture/c4.svg) | C4 microservices diagram |
| [docs/database/schema.md](docs/database/schema.md) | Database schema |
| [docs/postman/collection.json](docs/postman/collection.json) | Postman collection (`{{baseUrl}}`) |
| [docs/ops/env-production.md](docs/ops/env-production.md) | Production env vars and Key Vault secret names |
| [docs/ops/deploy-handoff.md](docs/ops/deploy-handoff.md) | Prod deploy checklist for cloud devops |
| [docs/README.md](docs/README.md) | Full documentation index |

---

## Git Workflow

Integration branch is **`develop`**. Role branches (`frontend`, `backend`, `database`, `devops-cloud`, …) merge to `develop` via PR. Prod deploys from **`main`**.

```bash
git checkout frontend   # or your role branch
git pull origin frontend
# make changes
git add -A
git commit -m "feat: description (PROJ-XX)"
git push origin frontend
# open PR into develop
```

Never commit to `main` directly. Require one review before merge.

See [`docs/ops/branching.md`](docs/ops/branching.md).

---

# MVP Deliverables

| Deliverable | Status |
|---|---|
| Portfolio / shop website wired to API | Done (public catalog + detail + admin CMS) |
| Commission request flow | Done (public form + admin inbox + offer/pay) |
| Customer accounts + Stripe checkout | Done (sign-up/sign-in, orders, commission pay) |
| SEO optimization | Done (metadata, OG/Twitter, sitemap, robots, canonicals) |
| Social integrations | Done (Instagram live feed via Studio / Key Vault) |
| Client training / handoff | **Done** (Aug 2026) — walkthrough, admin guide, and handover package delivered to Erin/Sandra |

---

*Sandra Armstrong · SAIT Capstone 2026 · Team JASON*
