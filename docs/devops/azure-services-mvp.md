# Azure Services for MVP

## Overview

This document lists Azure services required for the Sandra's Art MVP. The architecture uses **five Spring Boot deployables** (API gateway + four domain services), a Next.js frontend, **four PostgreSQL databases**, and Azure Blob Storage embedded in artwork-service.

### Related Documents

[azure-resource-plan.md](azure-resource-plan.md) · [image-storage-plan.md](image-storage-plan.md)

## Azure Services Required MVP

### 1. Azure App Service

| Detail | Value |
|---|---|
| Purpose | Hosts Next.js frontend, API gateway, and four backend microservices |
| Tier (dev/staging) | Basic B1 |
| Tier (production) | Standard S1 (scale up if needed) |
| Region | Canada Central |
| Instances | frontend, api-gateway, artwork-service, commission-service, auth-service, order-service |

**Not separate deployables:** file uploads (artwork-service + Blob), commission emails (commission-service notification adapter — Gmail SMTP default).

### 2. Azure Database for PostgreSQL

| Detail | Value |
|---|---|
| Purpose | Four logical databases: `artwork_db`, `commission_db`, `auth_db`, `order_db` |
| Tier (dev/staging) | Burstable B1ms |
| Tier (production) | General Purpose D2s |
| Region | Canada Central |
| Migrations | Each service runs its own Flyway scripts |

### 3. Azure Blob Storage

| Detail | Value |
|---|---|
| Purpose | Portfolio artwork images (uploaded by artwork-service) |
| Account Name | sandrasartprodstorage (prod) / sandraartdevstorage (dev) |
| Container | artworks |
| Access Level | Blob (public read) |
| Redundancy | LRS |
| Region | Canada Central |

See full details: [image-storage-plan.md](image-storage-plan.md)

### 4. Azure Key Vault

| Detail | Value |
|---|---|
| Purpose | Stores sensitive credentials and secrets |
| Region | Canada Central |
| Secrets Stored | `JWT_SECRET`, per-service DB connection strings, Blob credentials, Gmail SMTP credentials (`GMAIL_USERNAME` / `GMAIL_APP_PASSWORD`); SendGrid API key only if/when SendGrid mode is enabled |
| Access | App Service managed identity |

### 5. Azure Static Web Apps (optional alternative for frontend)

| Detail | Value |
|---|---|
| Purpose | Alternative hosting for Next.js frontend |
| Tier | Free (sufficient for MVP) |
| Region | Canada Central |

## Environment Variables

All services require environment variables, stored in Azure Key Vault in production and `.env` locally.

| Variable | Used By |
|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | All backend services |
| `ARTWORK_DB_NAME` | artwork-service |
| `COMMISSION_DB_NAME` | commission-service |
| `ORDER_DB_NAME` | order-service |
| `AUTH_DB_NAME` | auth-service |
| `JWT_SECRET` | auth-service (sign), artwork + commission + order (validate) |
| `ARTWORK_SERVICE_URL` | api-gateway |
| `COMMISSION_SERVICE_URL` | api-gateway |
| `AUTH_SERVICE_URL` | api-gateway |
| `ORDER_SERVICE_URL` | api-gateway |
| `AZURE_STORAGE_CONNECTION_STRING` | artwork-service |
| `NOTIFICATION_MODE` | commission-service (`gmail` default; also `logging`, `queue`; `sendgrid` optional/future) |
| `GMAIL_USERNAME` / `GMAIL_APP_PASSWORD` | commission-service (and related mail) when `gmail` mode |
| `SENDGRID_API_KEY` | commission-service only when `sendgrid` mode is enabled (optional/future) |
