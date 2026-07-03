# Commission service structure (`apps/commission-service`)

Spring Boot 3.5 microservice for guest commission submissions and admin listing.

**Team roles:** Backend (API) — Shiyun (Owen / Anagha assistance); Software Architect (Database) - Jasmeen, Nikitha  
**Status:** Implemented  
**Port:** 8081 (internal) — public access via api-gateway `:8082`

## Run locally

**Recommended:** IntelliJ **commission-service** or **Start All Services** (`.run/` — see root [README.md](../../README.md)). Run `docker compose up -d postgres` from repo root first.

**Maven fallback:**

```bash
./apps/artwork-service/mvnw -f pom.xml install -DskipTests
cd apps/commission-service && ./mvnw spring-boot:run
```

Health (direct): `GET http://localhost:8081/api/v1/health`  
Public (via gateway): `GET http://localhost:8082/api/v1/commissions`

## Package layout

`com.sandrasart.commissionservice` — `controller`, `dto`, `entity`, `repository`, `service`, `notification`, `config`

## Resources

- `src/main/resources/application.properties` — datasource (`commission_db` on port **5433**), Flyway enabled
- `src/main/resources/db/migration/V1__commission_requests.sql` — owns `commission_requests` table
- `src/main/resources/db/migration/V2__commission_status_and_reply.sql` — status enum, `admin_reply`, index

## Notifications

`NotificationPort` with `LoggingNotificationAdapter` (default) and `QueueNotificationAdapter` stub. Set `NOTIFICATION_MODE=logging|sendgrid|queue`.

See [database/README.md](../../database/README.md) and [docs/database/database-scope.md](../database/database-scope.md).
