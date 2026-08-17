# Documentation index

Docs are grouped by role. Prefer this index over hunting the tree.

| Folder | Team role(s) | Contents |
|--------|--------------|----------|
| [api/](api/) | Backend — Shiyun (Owen / Anagha) | [REST contract](api/contract.md), [Postman collection](postman/collection.json) |
| [architecture/](architecture/) | Backend — Shiyun | [C4 diagram](architecture/c4.svg), [adr-auth](architecture/adr-auth.md), [adr-payment](architecture/adr-payment.md), NFR, CMS decision |
| [client/](client/) | PM / client — Owen | Erin/Sandra-facing notes: [feature list](client/feature-list.md), [content deadlines](client/content-deadlines.md) (historical), [open questions](client/open-questions.md) (archived), [payments overview](client/payments-overview.md), [custom admin + commission storage](client/custom-admin-and-commission-storage.md) |
| [handover/](handover/) | PM — Owen | **Handover package (Aug 2026).** [admin guide](handover/admin-guide.docx), [Instagram guide](handover/instagram-guide.docx), [payments guide](handover/payments-guide.docx), [production ownership](handover/production-ownership-guide.docx), [site copy inventory](handover/sandra-armstrong-site-copy-inventory.xlsx) |
| [database/](database/) | Database — Jasmeen, Nikitha | [ERD](database/erd.svg), [schema overview](database/schema.md); Flyway SQL per service ([database/README.md](../database/README.md)) |
| [design/](design/) | Frontend — Owen | [Site map](design/site-map.md) (live routes: [`apps/frontend/docs/pages/site-map.md`](../apps/frontend/docs/pages/site-map.md)); tokens live in frontend CSS |
| [ops/](ops/) | Cloud — Nikitha, Jasmeen | [Azure resources](ops/azure-resources.md), [deploy handoff](ops/deploy-handoff.md), [env production](ops/env-production.md), [env checklist](ops/env-production-checklist.md), [image delivery](ops/image-delivery.md), [branching](ops/branching.md), service notes |
| [project/](project/) | PM — Owen | [working agreement](project/working-agreement.md), [milestones](project/milestones.md), [team & stack](project/team.md), [validation matrix](project/validation-matrix.md) |

## Architecture quick reference

| Component | Path | Public port |
|-----------|------|-------------|
| Frontend | `apps/frontend` | 3000 |
| API Gateway | `apps/api-gateway` | **8082** (gateway; browser uses Next BFF `/api/v1`) |
| Artwork service | `apps/artwork-service` | 8080 (internal) |
| Commission service | `apps/commission-service` | 8081 (internal) |
| Auth service | `apps/auth-service` | 8083 (internal) |
| Order service | `apps/order-service` | 8084 (internal) |
| Shared JWT lib | `libs/common-security` | — |
| Shared AI helper | `libs/common-ai` | — |
| Shared Stripe helper | `libs/common-payment` | — |

See the root [README](../README.md) for Jira and shared Drive links.
