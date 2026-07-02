# Dev Blob Container — Connection Guide

## Overview

Azure Blob Storage dev container for portfolio artwork images. Upload logic lives in **artwork-service** (`BlobStorageService`), not a separate microservice.

## Container Details

| Setting | Value |
|---|---|
| Storage Account | sandrasartdevstorage |
| Container Name | artworks |
| Resource Group | sandras-art-dev-rg |
| Region | Canada Central |
| Access Level | Private (or blob for public read in prod) |
| Redundancy | LRS |

## Local Setup

1. Copy `.env.example` to `.env` at repo root
2. For local dev without Azure, leave `azure.storage.enabled=false` in artwork-service (default)
3. To test real uploads, set in root `.env`:

```env
AZURE_STORAGE_CONNECTION_STRING=<connection-string-from-azure-portal>
AZURE_STORAGE_CONTAINER_NAME=artworks
```

And in artwork-service `application.properties` or env: `azure.storage.enabled=true`

## How to Get the Connection Key

1. Go to portal.azure.com
2. Navigate to sandrasartdevstorage storage account
3. Under Security + networking → Access keys
4. Copy key1 or the Connection string
5. Paste into your local `.env` file

### Related Documents

- [azure-resource-plan.md](azure-resource-plan.md)
- [image-storage-plan.md](image-storage-plan.md)
- [artwork-service-structure.md](artwork-service-structure.md)
