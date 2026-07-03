# Long-Term Changes

Architecture restructure (database-per-service, auth-service, API gateway) is **implemented** on `develop`. Remaining items below.

---

## Completed (microservices split)

| Concern | Location |
|---------|----------|
| Admin JWT login | `apps/auth-service` |
| Commission APIs | `apps/commission-service` |
| Artwork APIs + blob storage | `apps/artwork-service` |
| Public API routing | `apps/api-gateway` (:8082) |
| Shared JWT validation | `libs/common-security` |
| Per-service Flyway + DB | `artwork_db`, `commission_db`, `auth_db` |

---

## Still deferred

| Item | Notes |
|------|-------|
| Admin commissions inbox API wiring | Replace mock list in `/admin/commissions` |
| Admin portfolio CMS UI | Backend CRUD exists; admin UI not built |
| SendGrid email | Set `notification.mode=sendgrid` when ready |
| Async queue notifications | Set `notification.mode=queue`; implement `QueueNotificationAdapter` |
| Azure Blob in production | Set `azure.storage.enabled=true` on artwork-service |
| JWKS endpoint | Replace shared `JWT_SECRET` with auth-service public key |
| Production Key Vault / IaC | Per [azure-resource-plan.md](../devops/azure-resource-plan.md); dev deploy via `azure-deploy.yml` |

---

## API docs and contracts

- Align Postman example JSON with runtime responses where still mismatched
- Update `api-docs-scope.md` statuses when deliverables are finalized

---

## DevOps and Azure

- Deploy gateway + each microservice to its own App Service
- Wire Key Vault secrets per service and environment
