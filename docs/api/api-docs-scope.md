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

Swagger UI is exposed per service when running locally (e.g. `http://localhost:8080/api/v1/swagger-ui.html` for artwork-service).
