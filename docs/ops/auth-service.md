# Auth service structure (`apps/auth-service`)

Spring Boot 3.5 microservice for admin and customer authentication, JWT issuance, password reset, and super-admin user management.

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)  
**Related Jira:** PROJ-31 (ADR-001)  
**Port:** 8083 (internal) — public access via api-gateway `:8082`  
**Last updated:** 2026-07-20

## Run locally

**Recommended:** IntelliJ **auth-service** or **Start All Services** (`.run/` — see root [README.md](../../README.md)). Run `docker compose up -d postgres` from repo root first.

**Maven fallback:**

```bash
./apps/artwork-service/mvnw -f pom.xml install -DskipTests
cd apps/auth-service && ./mvnw spring-boot:run
```

Auth (via gateway): `POST http://localhost:8082/api/v1/auth/login`  
Health (direct): `GET http://localhost:8083/api/v1/health`

Default admin email: `admin@sandrasart.ca` (seeded in `auth_db` via Flyway; password not documented in markdown).

## API surface

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/auth/register` | Public | Customer self-registration |
| POST | `/auth/login` | Public | Shared login — admin or customer; returns JWT + `role` |
| POST | `/auth/forgot-password` | Public | Email reset link (always 200 to avoid enumeration) |
| POST | `/auth/reset-password` | Public | Reset with token (1-hour expiry) |
| GET | `/admin/users` | SUPER_ADMIN | List admin accounts |
| POST | `/admin/users` | SUPER_ADMIN | Create admin / super admin |
| PATCH | `/admin/users/:id` | SUPER_ADMIN | Disable or reset password |
| DELETE | `/admin/users/:id` | SUPER_ADMIN | Soft delete (`enabled: false`) |
| GET | `/admin/customers` | SUPER_ADMIN | List customer accounts |
| DELETE | `/admin/customers/:id` | SUPER_ADMIN | Soft delete customer |

**Roles:** `ADMIN`, `SUPER_ADMIN`, `CUSTOMER` (JWT claim + login response).

**Email:** `normalizeEmail` (trim + lowercase) on register, login, and forgot-password.

**Sign-up terms:** Frontend `acceptedTerms` checkbox only — not in `RegisterRequest`.

## Package layout

`com.sandrasart.authservice` — `controller`, `dto`, `entity`, `repository`, `service`, `notification`, `config`

JWT signing uses `JwtTokenService` from `libs/common-security`. Artwork, commission, and other services validate tokens with `JwtValidator` / `JwtAuthFilter`.

## Resources

- `src/main/resources/application.properties` — datasource (`auth_db` on port **5433**), Flyway, JWT secret, email settings
- `src/main/resources/db/migration/` — **V1–V9** (verified 2026-07-20):

| Script | Purpose |
|--------|---------|
| `V1__admin.sql` | `admin` table |
| `V2__seed_admin.sql` | Seed admin |
| `V3__admin_timestamps.sql` | Timestamps |
| `V4__admin_role.sql` | Role column |
| `V5__admin_enabled.sql` | Soft-delete flag |
| `V6__customer_table.sql` | `customer` table |
| `V7__update_admin_password.sql` | Admin password seed update |
| `V8__normalize_admin_phone_format.sql` | Phone normalize |
| `V9__password_reset_tokens.sql` | Password reset tokens |

See [adr-auth.md](../architecture/adr-auth.md) and [database/README.md](../../database/README.md).
