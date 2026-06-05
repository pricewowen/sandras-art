# Image Storage Plan - Azure Blob Storage

## Overview
This document outlines how portfolio images will be stored and served using Azure Blob Storage.All artwork images uploaded by Sandra are stored in a dedicated Blob container and served to the frontend via CDN URL.

## Related Documents
- [Azure Resource Plan](azure-resource-plan.md)

## Container Structure 

| Setting | Value |
|---|---|
| Storage Account | sandraartprodstorage (prod) / sandraartdevstorage (dev) |
| Container Name | artwork-images |
|Access Level | Blob (public read- images are publicly viewable) |
| Region | Canada Central - matches all other project resources |

## Image Types Supported 

| Type | Format | Max Size | Purpose | 
|---|---|---|---|
| Portfolio images | .jpg, . jpeg | 10 MB | Main artwork display |
| Thumbnail images | .jpg, .jpeg | 2 MB | Gallery View |
| Process/details images | .jpg, .jpeg, .png | 10 MB | Optional close-up shots |

## How Images are Stored 

1. Sandra uploads an image via admin panel
2. The File Storage Service receives the upload
3. The image is stored in Azure Blob Storage under artwork-images/ container
4. A public CDN URL is returned and saved in the image _url column of the artworks table in PostgreSQL
5. The frontend fetches and displays the image directly via the CDN URL

## Environmental Variables

The following environment variables are required for Blob Storage access. All values are stored in Azure Key Vault - never hardcoded or committed to GitHub

| Variable | Description |
|---|---|
| AZURE_STORAGE_ACCOUNT_NAME | Storage account name (e.g. sandrasartprodstorage) |
| AZURE_STORAGE_ACCOUNT_KEY | Storage account access key (from Azure Key Vault) |
| AZURE_STORAGE_CONTAINER_NAME | Container name (e.g. artwork-images) |
| AZURE_CDN_ENDPOINT | CDN endpoint URL for serving images |