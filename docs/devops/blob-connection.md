# Dev Blob Container — Connection Guide

## Overview

Azure Blob Storage dev container for portfolio artwork images. Upload logic lives in **artwork-service** (`BlobStorageService`), not a separate microservice.

## Container Details

| Setting | Value |
|---|---|
| Storage Account | sandraartdevstorage |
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
AZURE_STORAGE_ENABLED=true
AZURE_STORAGE_ACCOUNT_NAME=sandraartdevstorage
AZURE_STORAGE_ACCOUNT_KEY=<key-from-azure-portal>
```

Containers `artworks` and `references` are hardcoded in the service (not env).

## How to Get the Connection Key

1. Go to portal.azure.com
2. Navigate to sandraartdevstorage storage account
3. Under Security + networking → Access keys
4. Copy **key1** (account key) — paste into `AZURE_STORAGE_ACCOUNT_KEY` in your local `.env`
5. Account name goes in `AZURE_STORAGE_ACCOUNT_NAME` (services do not use a connection-string env var)

### Related Documents

- [azure-resource-plan.md](azure-resource-plan.md)
- [image-storage-plan.md](image-storage-plan.md)
- [artwork-service-structure.md](artwork-service-structure.md)
