# Commission service structure (`apps/commission-service`)

Spring Boot 3.5 microservice for guest commission submissions and admin listing.

**Team roles:** Backend (API) — Shiyun (Owen / Anagha assistance); Software Architect (Database) - Jasmeen, Nikitha  
**Status:** Implemented  
**Port:** 8081 (internal) — public access via api-gateway `:8082`  
**Last updated:** 2026-07-20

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

- `src/main/resources/application.properties` — datasource (`commission_db` on port **5433**), Flyway enabled, `notification.mode=${NOTIFICATION_MODE:gmail}`
- `src/main/resources/db/migration/` — **V1–V13** (verified 2026-07-20), including:

| Script | Purpose |
|--------|---------|
| `V1__commission_requests.sql` | Owns `commission_requests` table |
| `V2__commission_status_and_reply.sql` | Status + `admin_reply` |
| `V3__commission_detail_columns.sql` | Detail columns |
| `V4`–`V5` | Seed data |
| `V6__optional_phone.sql` | Phone nullable |
| `V7__industry_commission_statuses.sql` | Statuses: `New`, `In Progress`, `Accepted`, `Closed` |
| `V8`–`V11` | Column limits, province, phone normalize, seed backfill |
| `V12__commission_images.sql` | `commission_images` table |
| `V13__commission_inbox_index.sql` | Inbox index |

## Notifications

`NotificationPort` with:

| Mode | Adapter | Notes |
|------|---------|--------|
| `gmail` (**default**) | `GmailNotificationAdapter` | `NOTIFICATION_MODE=gmail` |
| `logging` | `LoggingNotificationAdapter` | Stub — logs only |
| `queue` | `QueueNotificationAdapter` | Stub |
| `sendgrid` | — | Not primary; do not treat as default |

Set `NOTIFICATION_MODE=gmail|logging|queue` (and related SMTP env for Gmail).

## Payments

Helcim not live in this service yet. Shop/commission payment adapters elsewhere use `LoggingPaymentAdapter` stub only — no `HelcimPaymentAdapter` class.

See [database/README.md](../../database/README.md) and [docs/database/database-scope.md](../database/database-scope.md).
