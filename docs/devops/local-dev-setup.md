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

### Step 3 — Install Common Security Library

**Windows:**
```bash
cd libs/common-security
.\mvnw.cmd install -DskipTests
cd ../..
```

**Mac/Linux:**
```bash
cd libs/common-security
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

## Admin Login (Dev Only)

URL: http://localhost:3000/sign-in  
Email: admin@sandrasart.ca  
Password: SandrasArt1!

> Prefer `/sign-in` over `/admin/login`.


---

## Troubleshooting

### Port already in use
```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Flyway checksum error

Local DBs that already applied an older copy of a migration (for example artwork-service `V18__admin_test_seed_data.sql` after it was edited) fail validate on startup. Prefer a clean local volume:

```bash
docker compose down -v
docker compose up -d postgres
```

Then recreate the four databases (Step 5) and restart services. Do **not** re-edit applied migration files to “fix” checksums — use `flyway repair` only when you intentionally changed a migration that already ran in a shared environment.

### common-security not found
```bash
cd libs/common-security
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

## Related Documents

- [environment-urls.md](environment-urls.md)
- [dev-env-vars.md](dev-env-vars.md)
- [app-settings.md](app-settings.md)
- [stripe-local-checkout.md](stripe-local-checkout.md) — shop Purchase → Stripe test checklist

---

*Stored in `docs/devops/` per PROJ-205 acceptance criteria.*