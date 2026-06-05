# Long-Term Changes

Deferred work to move from the Sprint 1 foundation scaffold to the required **microservices** architecture. Current shortcuts in `artwork-service` are temporary only.

---

## Backend service split

`apps/artwork-service` currently hosts auth, artworks, commissions, and health on one port. Per [azure-resource-plan.md](../devops/azure-resource-plan.md) and the C4 diagram, split into separate deployables:

| Concern | Target | Notes |
|---------|--------|--------|
| Admin/customer login, JWT | `auth-service` (new) | Move `AuthController`, JWT filter, `SecurityConfig` auth logic |
| Commission APIs | `apps/commission-service` | Move `CommissionController` and related code; scaffold exists |
| Artwork APIs | `apps/artwork-service` | Keep portfolio CRUD here |
| Image uploads | File storage service (new) | Blob upload handling out of artwork flows |
| Commission emails | Notification service (new) | SendGrid integration |

After split: update Postman `baseUrl` per service (or add API gateway / BFF), and document routing in `mvp-api-contract.md`.

---

## Auth and security

- Replace stub login (`TODO_IMPLEMENT_JWT`) with real JWT issuance and validation (ADR-001).
- Add JWT filter to protected routes (`/admin/**`, etc.).
- Store `JWT_SECRET` in Azure Key Vault for non-local environments.

---

## Code structure (`artwork-service` and future services)

- Align packages with [repo-structure.md](../devops/repo-structure.md): `entity/` (or standardize on `model/`), add `service/` layer — controllers should not call repositories directly long term.
- Add explicit springdoc `@Configuration` bean if required beyond `application.properties`.

---

## API docs and contracts

- Add `GET /health` to `mvp-api-contract.md`.
- Align Postman example JSON field names with runtime responses (`artworkId` vs `id`, nested images, pagination).
- Update `api-docs-scope.md` statuses when deliverables are finalized.

---

## Database and seed data

- PROJ-40 seed: add third artwork category (`commissions`) to match site map and Jira acceptance criteria.
- ~~Confirm migration ownership between init schema and seed tasks.~~ **Resolved:** single Flyway path at `apps/artwork-service/src/main/resources/db/migration/` (see [database/README.md](../../database/README.md)).

---

## Frontend and integration

- Point Next.js API calls at the correct service URLs once backends are split.
- Verify CORS origins per deployed service URL, not only `localhost:3000`.

---

## DevOps and Azure

- Deploy each microservice to its own App Service (per Azure plan naming).
- Add path-scoped CI workflows for new `apps/*-service` folders when they become active.
- Wire Key Vault, Postgres connection strings, and Blob credentials per environment.

---

## Architecture constraint

**Microservices only** — no monolithic backend. The Sprint 1 single-app setup in `artwork-service` is temporary scaffolding only. All backend concerns must be split into separate deployables per the C4 diagram and [azure-resource-plan.md](../devops/azure-resource-plan.md). Do not add shared business logic that would block that split.
