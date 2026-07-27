# Documentation index

Docs are grouped by role and feature in this monorepo.

| Folder | Team role(s) | Contents |
|--------|--------------|----------|
| [api/](api/) | Backend (API) — Shiyun (Owen / Anagha assistance) | [MVP REST contract v2](api/mvp-api-contract.md) (gateway base URL), [Postman collection](../postman/Sandras-Art-MVP.postman_collection.json) |
| [architecture/](architecture/) | Backend (API) — Shiyun (Owen / Anagha assistance) | [C4 diagram (v3)](architecture/sandra-art-c4-microservices-v3.svg), [adr-auth.md](architecture/adr-auth.md), [adr-payment.md](architecture/adr-payment.md), NFR, CMS decision |
| [client/](client/) | PM / client handoff — Owen | Erin/Sandra-facing docs: [MVP feature list](client/mvp-feature-list.md), [content deadlines](client/content-deadlines.md), [custom admin + commissions](client/custom-admin-and-commission-storage.md) (PROJ-215), [open questions](client/open-questions.md), [payments overview](client/payments-overview.md) |
| [database/](database/) | Software Architect (Database) - Jasmeen, Nikitha | [ERD](database/entity-relationship-diagram.svg), [schema v0.1](database/mvp-database-schema-v0.1.md); Flyway SQL per service (see [database/README.md](../database/README.md)) |
| [design/](design/) | Frontend — Owen (Anagha assistance) | [Site map](design/mvp-site-map.md), design tokens |
| [copy/](copy/) | Frontend — Owen | Site copy: [inventory](copy/inventory.md), [Excel](copy/copy-inventory.xlsx), [CSV](copy/copy-inventory.csv), [best practices](copy/best-practices.md) |
| [devops/](devops/) | Cloud Deployment - Nikitha, Jasmeen | Repo layout, branching, [Azure resource plan](devops/azure-resource-plan.md), [prod deploy handoff](devops/prod-deploy-handoff.md), [production env vars](devops/production-env-vars.md), [image delivery (Blob only, no CDN)](devops/image-delivery.md), [cleanup plan](devops/cleanup-plan.md), service structure notes |
| [project/](project/) | PM - Owen | Business Canvas on [shared Drive](https://drive.google.com/drive/folders/16KGpjecI-UVDobFLTDII5H-uHSSBUa1y) (PROJ-55), [team working agreement](project/team-working-agreement.md) (PROJ-9), [capstone milestones](project/capstone-milestones.md) (PROJ-35), [Sprint 1 kickoff & risk log](project/sprint-1-kickoff-syncs-risk-log.md) (PROJ-11), [Sprint 2 kickoff & risk log](project/sprint-2-kickoff-syncs-risk-log.md) (PROJ-57), [Sprint 3 kickoff & risk log](project/sprint-3-kickoff-syncs-risk-log.md) (PROJ-132), [team & tech stack](project/team-and-tech-stack.md), [branching strategy](devops/branching-strategy.md) (PROJ-45) |
| [agents/](../agents/) | AI assistants | Onboarding, best practices, implementation status, cleanup playbooks — start at [agents/README.md](../agents/README.md) or root [AGENTS.md](../AGENTS.md) |

## Architecture quick reference

| Component | Path | Public port |
|-----------|------|-------------|
| Frontend | `apps/frontend` | 3000 |
| API Gateway | `apps/api-gateway` | **8082** (browser entry) |
| Artwork service | `apps/artwork-service` | 8080 (internal) |
| Commission service | `apps/commission-service` | 8081 (internal) |
| Auth service | `apps/auth-service` | 8083 (internal) |
| Order service | `apps/order-service` | 8084 (internal) |
| Shared JWT lib | `libs/common-security` | — (Maven dependency) |
| Shared Stripe Checkout helper | `libs/common-payment` | — (Maven dependency) |

See the root [README](../README.md) for links to Jira and shared Drive.
