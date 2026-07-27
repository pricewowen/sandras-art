# Commission service structure (`apps/commission-service`)

Spring Boot 3.5 microservice for guest commission submissions, admin offer/decline, and customer acceptance payment.

**Team roles:** Backend (API) — Shiyun (Owen / Anagha assistance); Software Architect (Database) - Jasmeen, Nikitha  
**Status:** Implemented  
**Port:** 8081 (internal) — public access via api-gateway `:8082`  
**Last updated:** 2026-07-23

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

`com.sandrasart.commissionservice` — `controller`, `dto`, `entity`, `repository`, `service`, `notification`, `payment`, `config`

## Resources

- `src/main/resources/application.properties` — datasource (`commission_db` on port **5433**), Flyway enabled, Gmail SMTP via `GMAIL_*`, Stripe via `STRIPE_*`
- `src/main/resources/db/migration/` — through **V21**, including:

| Script | Purpose |
|--------|---------|
| `V1__commission_requests.sql` | Owns `commission_requests` table |
| `V2__commission_status_and_reply.sql` | Status + `admin_reply` |
| `V3__commission_detail_columns.sql` | Detail columns |
| `V4`–`V5` | Seed data |
| `V6__optional_phone.sql` | Phone nullable |
| `V7__industry_commission_statuses.sql` | Earlier statuses (superseded by V21) |
| `V8`–`V11` | Column limits, province, phone normalize, seed backfill |
| `V12__commission_images.sql` | `commission_images` table |
| `V13__commission_inbox_index.sql` | Inbox index |
| `V20__commission_public_code.sql` | Public request codes (SR…) |
| `V21__commission_offer_payment.sql` | Statuses `New` \| `Awaiting Payment` \| `In Progress` \| `Closed`; offer/paid/session columns; `Accepted` → `In Progress` |
| `V22__sandra_request_public_code_prefix.sql` | Legacy `FR…` → `SR…` |

## Notifications

Gmail SMTP only via `GmailNotificationAdapter` (`NotificationPort`). Requires `GMAIL_USERNAME` and `GMAIL_APP_PASSWORD`.

## Payments

Same Stripe adapter pattern as artwork-service (`PaymentPort` / `StripePaymentAdapter` / `LoggingPaymentAdapter`). Customer pays **full offer** via `POST /commissions/:id/checkout`. Webhook: `POST /commissions/payments/webhook`. Stub (no key) marks paid immediately.

See [database/README.md](../../database/README.md) and [docs/database/database-scope.md](../database/database-scope.md).
