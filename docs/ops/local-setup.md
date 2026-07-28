# Local Development Setup — Sandra Armstrong



## Prerequisites

- Git
- Java 21 (Eclipse Temurin)
- Node.js 22 LTS
- Docker Desktop
- VS Code or IntelliJ IDEA

---

## Quick Start

### Step 1 — Clone the Repository

```bash
git clone https://github.com/pricewowen/sandras-art.git
cd sandras-art
git checkout develop
git pull origin develop
```

### Step 2 — Set Up Environment Variables

```bash
cp .env.example .env
```

Open `.env` and fill in:
- `AZURE_STORAGE_ACCOUNT_KEY` — from Azure Portal
- `JWT_SECRET` — any long random string
- `AZURE_KEY_VAULT_URI` — shared/dev Key Vault URL (required for Studio OpenRouter/Instagram; local uses `az login` + RBAC)
- Optional: `AI_OPENROUTER_MODEL` (defaults to `openai/gpt-4o-mini`)

### Step 3 — Install shared libraries

**Windows:**
```bash
cd libs/common-security
.\mvnw.cmd install -DskipTests
cd ../common-ai
.\mvnw.cmd install -DskipTests
cd ../common-payment
.\mvnw.cmd install -DskipTests
cd ../..
```

**Mac/Linux:**
```bash
cd libs/common-security
./mvnw install -DskipTests
cd ../common-ai
./mvnw install -DskipTests
cd ../common-payment
./mvnw install -DskipTests
cd ../..
```
### Step 4 — Start the Database

```bash
docker compose up -d postgres
```

### Step 5 — Create Databases (First Time Only)

```bash
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE artwork_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE commission_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE auth_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE order_db;"
```

### Step 6 — Start Backend Services

Open separate terminal for each:

**Auth Service:**
```bash
cd apps/auth-service
.\mvnw.cmd spring-boot:run
```

**Artwork Service:**
```bash
cd apps/artwork-service
.\mvnw.cmd spring-boot:run
```

**Commission Service:**
```bash
cd apps/commission-service
.\mvnw.cmd spring-boot:run
```

**Order Service:**
```bash
cd apps/order-service
.\mvnw.cmd spring-boot:run
```

**API Gateway:**
```bash
cd apps/api-gateway
.\mvnw.cmd spring-boot:run
```

### Step 7 — Start Frontend

```bash
cd apps/frontend
cp .env.example .env.local
npm install
npm run dev
```

Open: http://localhost:3000

---

## Service Ports

| Service | Port |
|---|---|
| Frontend | 3000 |
| API Gateway | 8082 |
| Artwork Service | 8080 |
| Commission Service | 8081 |
| Auth Service | 8083 |
| Order Service | 8084 |
| PostgreSQL | 5433 |
| pgAdmin | 5050 |

---

## Seed Logins (Dev Only)

URL: http://localhost:3000/sign-in

Local Flyway seeds create these accounts. **Passwords are not documented in markdown** — see auth-service Flyway seed migrations (or ask a teammate).

| Role | Email |
|---|---|
| ADMIN | admin@sandrasart.ca |
| SUPER_ADMIN (Jordan Hale) | dev@sandrasart.ca |
| ADMIN | maya.chen@sandrasart.ca |
| ADMIN | noah.patel@sandrasart.ca |
| ADMIN | elise.morgan@sandrasart.ca |
| CUSTOMER | ava.reed@example.com |
| CUSTOMER | marcus.cole@example.com |
| CUSTOMER | nora.kim@example.com |
| CUSTOMER | ethan.cole@example.com |
| CUSTOMER | sofia.reyes@example.com |
| CUSTOMER | daniel.hart@example.com |

Demo customers have matching profile data across auth, shop orders, and commissions. Phones use `(XXX) XXX-XXXX`. Advanced commissions/orders are claimed by real staff.

> Prefer `/sign-in` over `/admin/login`.

### Internal service secret and Swagger

Set `INTERNAL_SERVICE_SECRET` in the repo-root `.env` (see `.env.example`). Artwork uses it for `POST /orders/internal`, and order/commission/artwork use it for live JWT enabled checks against auth-service.

Swagger/OpenAPI is **off by default**. Set `APP_SWAGGER_ENABLED=true` in root `.env` to enable Springdoc UI and `/api-docs` on all services (leave unset/`false` in Azure).

The API gateway returns **404** for `/api/v1/orders/internal` and `/api/v1/auth/internal/**`. Those paths are service-to-service only on `:8084` / `:8083`.

---

## Troubleshooting

### Port already in use
```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Flyway checksum error

Local DBs fail validate when already-applied migration files were edited (for example the comment cleanup pass). For **local only**, repair checksums then migrate pending versions:

```bash
# From repo root. Repeat for order_db, commission_db, auth_db, artwork_db
# with the matching apps/<service>/src/main/resources/db/migration path.

docker run --rm `
  -v "${PWD}/apps/order-service/src/main/resources/db/migration:/flyway/sql" `
  flyway/flyway:11.7.2 `
  -url="jdbc:postgresql://host.docker.internal:5433/order_db" `
  -user=sandra_admin `
  -password="%POSTGRES_PASSWORD%" `
  repair

docker run --rm `
  -v "${PWD}/apps/order-service/src/main/resources/db/migration:/flyway/sql" `
  flyway/flyway:11.7.2 `
  -url="jdbc:postgresql://host.docker.internal:5433/order_db" `
  -user=sandra_admin `
  -password="%POSTGRES_PASSWORD%" `
  migrate
```

Or wipe and recreate (loses local data):

```bash
docker compose down -v
docker compose up -d postgres
```

Then recreate the four databases (Step 5) and restart services. Do **not** re-edit applied migrations to “fix” checksums in shared environments without an intentional `flyway repair`.

### common-security, common-ai, or common-payment not found
```bash
cd libs/common-security
.\mvnw.cmd install -DskipTests
cd ../common-ai
.\mvnw.cmd install -DskipTests
cd ../common-payment
.\mvnw.cmd install -DskipTests
```

### Database does not exist
```bash
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE artwork_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE commission_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE auth_db;"
docker exec -it sandra_art_db_postgres psql -U sandra_admin -d postgres -c "CREATE DATABASE order_db;"
```

---

## Local vs Azure production

| Concern | Local (`.env`) | Azure production (App Settings / Key Vault) |
|---------|----------------|---------------------------------------------|
| Stripe | Optional. Omit `STRIPE_SECRET_KEY` and set `APP_PAYMENTS_ALLOW_STUB=true` for stub checkout | **Must** set `STRIPE_SECRET_KEY` + webhook secret. Leave `APP_PAYMENTS_ALLOW_STUB` unset/`false` |
| Email | May set `EMAIL_ENABLED=false` (logs `[EMAIL STUB]`, no SMTP) | **Must** keep `EMAIL_ENABLED=true` with real Gmail credentials |
| Blob | May set `AZURE_STORAGE_ENABLED=false` (uploads refuse; no fake URLs) | **Must** enable Blob with account name + key. **Do not add CDN** — direct Blob URLs only |
| Secrets | Long local `JWT_SECRET` / `INTERNAL_SERVICE_SECRET` OK for Docker | Strong unique secrets from Key Vault only |

There is **no** in-app prod/dev toggle. Environment is chosen by which `.env` or Azure App Settings you load. See [env-production.md](env-production.md) and [env-local.md](env-local.md). Per-service `apps/*/.env.example` files document Azure key lists; local Spring still uses the **repo-root** `.env` only. First prod deploy: [env-production-checklist.md](env-production-checklist.md).

---

## Related Documents

- [environment-urls.md](environment-urls.md)
- [env-local.md](env-local.md)
- [env-production.md](env-production.md)
- [env-production-checklist.md](env-production-checklist.md)
- [image-delivery.md](image-delivery.md)
- [stripe-local.md](stripe-local.md) — shop Purchase → Stripe test checklist

---

*Stored in `docs/ops/` per PROJ-205 acceptance criteria.*