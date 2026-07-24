# Long-Term Changes

Architecture restructure (database-per-service, auth-service, API gateway) is **implemented** on `develop`. Remaining items below.

> **Status note (2026-07-24, Sprint 5):** Stripe adapters, admin artwork delete UI, Admin AI assist, Studio settings, customer auth, and Azure deploy are done — see Completed. Email is **Gmail SMTP only**. Live card charges still need Sandra’s Stripe merchant keys in the environment.

---

## Completed (microservices split)

| Concern | Location |
|---------|----------|
| Admin JWT login | `apps/auth-service` |
| Customer register + login | `apps/auth-service` + frontend `/sign-in`, `/sign-up` |
| Commission APIs (incl. reply / status / offer / checkout) | `apps/commission-service` |
| Artwork APIs + blob storage | `apps/artwork-service` |
| Orders API | `apps/order-service` (:8084) |
| Public API routing | `apps/api-gateway` (:8082) |
| Shared JWT validation | `libs/common-security` |
| Per-service Flyway + DB | `artwork_db`, `commission_db`, `auth_db`, `order_db` |
| Admin commissions inbox + detail | `/admin/commissions` — list, Send offer / Decline; customer pays full offer to start |
| Admin listings / works CMS | `/admin/listings`, `/admin/works` (not `/admin/shop`, `/admin/portfolio`) |
| Admin artwork add/edit/delete UI | Multipart + Blob via gateway; delete on edit form (`ArtworkDeleteZone`) |
| Admin orders + users (super admin) | `/admin/orders`, `/admin/users` (`SUPER_ADMIN` + `ADMIN`) |
| Legal pages | `/privacy`, `/terms` (Alberta PIPA); footer links |
| Azure App Services (Canada Central) | CD via `azure-deploy.yml` on `develop` |
| Stripe shop + commission checkout | `StripePaymentAdapter` when `STRIPE_SECRET_KEY` set; `LoggingPaymentAdapter` otherwise |
| Admin AI assist | `/admin/ai/**` (categorize, describe, commission summary/check, moderate) via `libs/common-ai` + OpenRouter |
| Studio settings | `/admin/settings` — OpenRouter + Instagram Key Vault secrets; desk AI toggle |

---

## Still deferred

| Item | Notes |
|------|-------|
| Contact page details | `contact.ts` / contact content still placeholders until client confirms |
| Async queue notifications | Optional later enhancement (not implemented) |
| JWKS endpoint | Replace shared `JWT_SECRET` with auth-service public key |
| Production Key Vault / IaC | Per [azure-resource-plan.md](../devops/azure-resource-plan.md); deploy via `azure-deploy.yml` |
| Homepage category cards from API | Still static; Instagram feed is live when token is set |

---

## API docs and contracts

- Align Postman example JSON with runtime responses where still mismatched
- Update `api-docs-scope.md` statuses when deliverables are finalized

---

## DevOps and Azure

- Wire Key Vault secrets per service and environment
- Clarify / harden dev vs prod App Service separation as needed
