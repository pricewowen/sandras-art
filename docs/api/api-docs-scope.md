# API docs scope

**Team role:** Backend (API) — Shiyun (Owen / Anagha assistance)

| File | Status |
|------|--------|
| `mvp-api-contract.md` | Complete (PROJ-29) — gateway base URL and routing table |
| [postman/](../postman/) | Postman collection — `baseUrl` = gateway `:8082` |

## Public API

- **Base path:** `/api/v1/...`
- **Local gateway:** `http://localhost:8082/api/v1`
- **Browser clients** (frontend, Postman) use the gateway only — not internal service ports

Swagger UI / OpenAPI (`/swagger-ui.html`, `/api-docs`) is gated by `APP_SWAGGER_ENABLED` (default `true` locally; set `false` in Azure). Example when enabled: `http://localhost:8080/api/v1/swagger-ui.html` (artwork-service).

**Internal paths** (service-to-service only; gateway returns 404 if called publicly):

- `GET /auth/internal/account-status` — live JWT enabled check (header `X-Internal-Secret`)
- `GET /auth/internal/ai-settings` — OpenRouter key from Key Vault for artwork/commission AI (header `X-Internal-Secret`)
- `GET /auth/internal/instagram-settings` — Instagram Graph token from Key Vault for Next homepage (header `X-Internal-Secret`)
- `POST /orders/internal` — artwork → order create after webhook (header `X-Internal-Secret`)
