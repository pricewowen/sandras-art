# Azure App Service Settings — Dev Environment


## Overview

This document lists all environment variables configured in each Azure App Service for the dev environment. Secret values are not included — they are stored securely and managed per service.

---

### API Gateway (`sandras-art-dev-gateway`)

| Variable | Description |
|---|---|
| `ARTWORK_SERVICE_URL` | URL of artwork-service App Service |
| `COMMISSION_SERVICE_URL` | URL of commission-service App Service |
| `AUTH_SERVICE_URL` | URL of auth-service App Service |
| `JWT_SECRET` | Secret key for JWT token validation |

---

### Artwork Service (`sandras-art-dev-artwork`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for artwork_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |
| `AZURE_STORAGE_ACCOUNT_NAME` | Azure Blob Storage account name |
| `AZURE_STORAGE_CONTAINER_NAME` | Blob container name for artwork images |
| `AZURE_STORAGE_ACCOUNT_KEY` | Blob Storage access key |

---

### Commission Service (`sandras-art-dev-commission`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for commission_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |

---

### Auth Service (`sandras-art-dev-auth`)

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL for auth_db |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT token validation |

---

### Frontend (`sandras-art-dev-frontend`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | API Gateway public URL for frontend API calls |

---

## Notes

- Secret values are not stored in this document
- All JWT secrets must match across all services
- Database connections currently point to local PostgreSQL
- Azure PostgreSQL planned for Sprint 3
- Blob Storage key available from Azure Portal

---

## Related Documents

- [azure-resource-plan.md](azure-resource-plan.md)
- [dev-env-vars.md](dev-env-vars.md)
- [blob-connection.md](blob-connection.md)

---

*Stored in `docs/devops/` per PROJ-80 acceptance criteria.*