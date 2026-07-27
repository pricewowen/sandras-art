# Image Storage Plan — Azure Blob Storage

## Overview

Portfolio images are stored and served using **Azure Blob Storage inside artwork-service** (not a separate file-storage microservice). URLs are saved in `artwork_images.image_url` and served to the frontend as **direct Blob URLs**. Do not add CDN.

## Related Documents

- [Azure Resource Plan](azure-resource-plan.md)
- [blob-connection.md](blob-connection.md)
- [artwork-service-structure.md](artwork-service-structure.md)

## Container Structure

| Setting | Value |
|---|---|
| Storage Account | sandrasartprodstorage (prod) / sandraartdevstorage (dev) |
| Catalog container | `artworks` (code constant) — paths `listings/{id}/…` and `pieces/{id}/…` |
| References container | `references` (code constant, Private) — paths `{commissionId}/…` |
| Region | Canada Central |

## Image Types Supported

| Type | Format | Max Size | Purpose |
|---|---|---|---|
| Portfolio images | .jpg, .jpeg | 10 MB | Main artwork display |
| Thumbnail images | .jpg, .jpeg | 2 MB | Gallery view |
| Process/details images | .jpg, .jpeg, .png | 10 MB | Optional close-up shots |

## How Images are Stored

1. Sandra uploads an image via the admin panel (future story)
2. **artwork-service** receives the upload via `BlobStorageService`
3. The image is stored in Azure Blob Storage under the `artworks` container
4. A public URL is returned and saved in `image_url` on `artwork_images` in `artwork_db`
5. The frontend displays the image directly via the URL

Local development uses `azure.storage.enabled=false` (no-op stub). Enable blob upload in Azure with `azure.storage.enabled=true`.

## Environment Variables

Stored in Azure Key Vault in production; root `.env` locally.

| Variable | Description |
|---|---|
| `AZURE_STORAGE_ACCOUNT_NAME` / `AZURE_STORAGE_ACCOUNT_KEY` | Auth to the storage account (**secret**). Services do not read a connection-string env var. |
| `azure.storage.enabled` | `true` in Azure; `false` locally for no-op stub |

Container names (`artworks`, `references`) and path prefixes (`listings/`, `pieces/`, `{commissionId}/`) are code constants — not env vars.
