# Azure Services for MVP 

## Overview 
This document lists all Azure services required for the Sandra's Art MVP after the foundation phase. It covers the frontend, backend microservices, database, storage, and security services needed for a production-ready deployment.

### Related Documents
[azure-resource-plan.md](azure-resource-plan.md) · 
[image-storage-plan.md](image-storage-plan.md)

## Azure Services Required MVP

1. Azure App Service
   
   | Detail | Value |
   |---|---|
   | Purpose | Hosts the Next.js frontend and 5 Spring Boot microservices |
   | Tier (dev/Stagging) | Basic B1 |
   | Tier (Production) | Standard S1 (scale up if needed)
   | Region | Canada Central |
   | Instances | One per service (frontend, artwork, commission, auth, file-storage, notification) |

2. Azure Database for PostgreSQL
   
    
   | Detail | Value |
   |---|---|
   | Purpose | Stores artwork listings and commission requests |
   | Tier (Dev/Staging) | Burstable B1ms |
   | Tier (Production) | General Purpose D2s |
   | Region | Canada Central |
   | Tables | artworks, commissions |
   | Migrations | Managed by Flyway |

3. Azure Blog Storage 
    
   | Detail | Value |
   |---|---|
   | Purpose | Stores and serves portfolio artwork images |
   | Account Name | sandrasartprodstorage (prod) / sandrasartdevstorage (dev) |
   | Container | artwork-images |
   | Access Level | Blob (public read) |
   | Redundancy | LRS (Locally Redundant Storage) |
   | Region | Canada Central |

 See full details: [image-storage-plan.md](image-storage-plan.md)

4. Azure Key Vault
   
   | Detail | Value |
   |---|---|
   | Purpose | Stores all sensitive credentials and secrets |
   | Region | Canada Central |
   | Secrets Stored |  JWT_SECRET, DB connection string, SendGrid API key, Blob Storage key |
   | Access | App Service managed identity |

5.  Azure Static Web Apps  (optional alternative to App Service for frontend)  
   
   | Detail | Value |
   |---|---| 
   | Purpose | Alternative hosting for Next.js frontend |
   | Tier | Free (sufficient for MVP) |
   | Region | Canada Central |


## Environment Variables

All services require the following environment variables, stored in Azure Key Vault in production and `.env` locally.

| Variable | Used By |
|---|---|
| `POSTGRES_USER` | All backend services |
| `POSTGRES_PASSWORD` | All backend services |
| `POSTGRES_DB` | All backend services |
| `JWT_SECRET` | Auth Service |
| `AZURE_STORAGE_ACCOUNT_NAME` | File Storage Service |
| `AZURE_STORAGE_ACCOUNT_KEY` | File Storage Service |
| `AZURE_STORAGE_CONTAINER_NAME` | File Storage Service |
| `AZURE_CDN_ENDPOINT` | File Storage Service / Frontend |
| `SENDGRID_API_KEY` | Notification Service |   