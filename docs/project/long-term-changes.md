# Long-Term Changes

Architecture restructure (database-per-service, auth-service, API gateway) is **implemented** on `develop`. Remaining items below.

> **Status note (2026-07-20, mid Sprint 4):** Admin commissions, portfolio CMS UI, and Azure deploy are largely done — see Completed. Email default is **Gmail SMTP**, not SendGrid.

---

## Completed (microservices split)

| Concern | Location |
|---------|----------|
| Admin JWT login | `apps/auth-service` |
| Customer register + login | `apps/auth-service` + frontend `/sign-in`, `/sign-up` |
| Commission APIs (incl. reply / status) | `apps/commission-service` |
| Artwork APIs + blob storage | `apps/artwork-service` |
| Orders API | `apps/order-service` (:8084) |
| Public API routing | `apps/api-gateway` (:8082) |
| Shared JWT validation | `libs/common-security` |
| Per-service Flyway + DB | `artwork_db`, `commission_db`, `auth_db`, `order_db` |
| Admin commissions inbox + detail | `/admin/commissions` — list, reply, Accept/Decline wired |
| Admin listings / works CMS | `/admin/listings`, `/admin/works` (not `/admin/shop`, `/admin/portfolio`) |
| Admin artwork add/edit UI | Multipart + Blob via gateway |
| Admin orders + users (super admin) | `/admin/orders`, `/admin/users` (`SUPER_ADMIN` + `ADMIN`) |
| Legal pages | `/privacy`, `/terms` (Alberta PIPA); footer links |
| Azure App Services (Canada Central) | CD via `azure-deploy.yml` on `develop` |

---

## Still deferred

| Item | Notes |
|------|-------|
| Helcim card checkout | `LoggingPaymentAdapter` stub only; Purchase button inert |
| Forgot-password UI | Auth-service endpoints exist; sign-in UI not fully wired |
| Admin artwork delete UI | `DELETE` API exists; admin UI not yet |
| Contact page details | `Contact.ts` / contact content still placeholders until client confirms |
| Admin AI assist | Planned (not public reviews); **not implemented** |
| SendGrid email | Optional — default is **Gmail SMTP** (`NOTIFICATION_MODE=gmail`); set `sendgrid` only if switching providers |
| Async queue notifications | Set `notification.mode=queue`; implement `QueueNotificationAdapter` |
| JWKS endpoint | Replace shared `JWT_SECRET` with auth-service public key |
| Production Key Vault / IaC | Per [azure-resource-plan.md](../devops/azure-resource-plan.md); deploy via `azure-deploy.yml` |

---

## API docs and contracts

- Align Postman example JSON with runtime responses where still mismatched
- Update `api-docs-scope.md` statuses when deliverables are finalized

---

## DevOps and Azure

- Wire Key Vault secrets per service and environment
- Clarify / harden dev vs prod App Service separation as needed
