# Dev Blob Container - Connection Guide

## Overview 
This document describes the Azure Blob Storage dev container created for storing portfolio artwork images during local development and testing.

## Container Details 

| Settings | Value |
|---|---|
| Storage Account | sandraartdevstorage |
| Container Name | artworks |
| Resource Group | sandras-art-dev-rg |
| Region | Canada Central |
| Access Level | Private |
| Redundancy | LRS (Locally Redundant Storage) |

## Local Setup 

1. Copy .env.example to .env at repo root
2. Fill in the following variables from Azure Portal → sandraartdevstorage → Access keys:
   
  ```
AZURE_STORAGE_ACCOUNT_NAME=sandraartdevstorage
AZURE_STORAGE_ACCOUNT_KEY=<your-key-from-azure-portal>
AZURE_STORAGE_CONTAINER_NAME=artworks
AZURE_CDN_ENDPOINT=
AZURE_STORAGE_CONNECTION_STRING=
```

## How to Get the Connection Key

1. Go to portal.azure.com
2. Navigate to sandraartdevstorage storage account
3. Under Security + networking → click Access keys
4. Copy key1 or the Connection string
5. Paste into your local .env file

### Related Documents 
- [azure-resource-plan.md](azure-resource-plan.md)
- [image-storage-plan.md](image-storage-plan.md)