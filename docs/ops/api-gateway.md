# API Gateway structure (`apps/api-gateway`)

Spring Cloud Gateway — single public entry point for all backend APIs.

**Team role:** Cloud Deployment - Nikitha  
**Port:** 8082 (public)  
**Stack:** Spring Boot 3.5, Spring Cloud Gateway 2025.0.0

## Run locally

**Recommended:** IntelliJ **api-gateway** or **Start All Services** (`.run/` — see root [README.md](../../README.md)). No database — Postgres is started separately in a terminal if you are running backends too.

**Quick check (gateway only):** `GET http://localhost:8082/actuator/health`

**Maven fallback:**

```bash
cd apps/api-gateway && ./mvnw spring-boot:run
```

Public base URL: `http://localhost:8082/api/v1`

## Routes

| Public path | Upstream |
|-------------|----------|
| `/api/v1/artworks/**` | `ARTWORK_SERVICE_URL` (default `http://localhost:8080`) |
| `/api/v1/commissions/**` | `COMMISSION_SERVICE_URL` (default `http://localhost:8081`) |
| `/api/v1/auth/**` | `AUTH_SERVICE_URL` (default `http://localhost:8083`) |
| `/api/v1/health` | artwork-service health |

CORS is configured **only on the api-gateway** for local/dev when anything still calls the gateway from the browser. Microservices do not set CORS. After the HttpOnly BFF, the browser uses same-origin `/api/v1` on Next; Next talks to the gateway via `INTERNAL_API_URL` (see [httponly-bff.md](httponly-bff.md)).

## Security filters

| Filter | Behavior |
|--------|----------|
| `DenyInternalPathsFilter` | Returns **404** for public paths that must stay service-to-service only: `/api/v1/orders/internal` and `/api/v1/auth/internal/**` |

JWT validation and role checks still run on each downstream service. The gateway does not issue or validate JWTs.

## Resources

- `src/main/resources/application.properties` — routes, CORS, upstream URLs from `.env`
- [local-setup.md](local-setup.md) — `INTERNAL_SERVICE_SECRET`, Swagger gating
- [contract.md](../api/contract.md) and root [README.md](../../README.md)
