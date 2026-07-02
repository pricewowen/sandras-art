# Infrastructure scope

**Team role:** Cloud Deployment - Nikitha, Jasmeen

Azure deployment scripts, environment configuration, and IaC templates will live under [`../../infra/`](../../infra/) (PROJ-49, PROJ-50).

**Azure resource plan:** [azure-resource-plan.md](azure-resource-plan.md)

## Local development

PostgreSQL runs via root `docker-compose.yml` (PROJ-35):

- One Postgres container on host port **5433**
- Three databases: `artwork_db`, `commission_db`, `auth_db`
- Init script: `database/init/01-create-databases.sql`
- **Start manually** from repo root: `docker compose up -d postgres` (not via IntelliJ)

Microservices and gateway run locally via **IntelliJ** (`.run/` configs — see root [README](../../README.md)) or Maven (`mvnw spring-boot:run`). Start Postgres in a terminal before Spring Boot services.

## Deployables

| App | Azure target |
|-----|--------------|
| frontend | App Service or Static Web App |
| api-gateway | App Service |
| artwork-service | App Service |
| commission-service | App Service |
| auth-service | App Service |
