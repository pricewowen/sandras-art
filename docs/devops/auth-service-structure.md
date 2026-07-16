# Auth service structure (`apps/auth-service`)

Spring Boot 3.5 microservice for admin login and JWT issuance.

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)  
**Related Jira:** PROJ-31 (ADR-001)  
**Port:** 8083 (internal) — public access via api-gateway `:8082`

## Run locally

**Recommended:** IntelliJ **auth-service** or **Start All Services** (`.run/` — see root [README.md](../../README.md)). Run `docker compose up -d postgres` from repo root first.

**Maven fallback:**

```bash
./apps/artwork-service/mvnw -f pom.xml install -DskipTests
cd apps/auth-service && ./mvnw spring-boot:run
```

Login (via gateway): `POST http://localhost:8082/api/v1/auth/login`  
Health (direct): `GET http://localhost:8083/api/v1/health`

Default admin credentials: `admin@sandrasart.ca` / `SandrasArt1!` (seeded in auth_db via Flyway).

## Package layout

`com.sandrasart.authservice` — `controller`, `dto`, `config`

JWT signing uses `JwtTokenService` from `libs/common-security`. Artwork and commission services validate tokens with `JwtValidator` / `JwtAuthFilter`.

## Resources

- `src/main/resources/application.properties` — datasource (`auth_db` on port **5433**), Flyway, JWT secret
- `src/main/resources/db/migration/` — `admin` table and seed

See [adr-auth.md](../architecture/adr-auth.md) and [database/README.md](../../database/README.md).
