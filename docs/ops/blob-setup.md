# Blob storage setup

Portfolio and commission reference images use **Azure Blob Storage** inside artwork-service and commission-service (not a separate file microservice). The frontend serves **direct Blob URLs**. Do **not** add CDN — see [image-delivery.md](image-delivery.md).

## Containers (code constants — not env vars)

| Container | Service | Paths |
|---|---|---|
| `artworks` | artwork-service | `listings/{id}/…`, `pieces/{id}/…` |
| `references` | commission-service | `{commissionId}/…` |

| Setting | Dev | Prod |
|---|---|---|
| Storage account | `sandraartdevstorage` | `sandrasartprodstorage` (or team’s prod account) |
| Region | Canada Central | Canada Central |

## Image types

| Type | Format | Max size | Purpose |
|---|---|---|---|
| Portfolio images | .jpg, .jpeg | 10 MB | Main artwork display |
| Thumbnails | .jpg, .jpeg | 2 MB | Gallery |
| Process / detail | .jpg, .jpeg, .png | 10 MB | Optional close-ups |

## How uploads work

1. Admin uploads via the desk (listings / works / commission references)
2. The owning Spring service uses `BlobStorageService`
3. Blob URL is stored (`artwork_images.image_url` or commission reference fields)
4. Frontend displays the URL directly

## Local setup

1. Copy root [`.env.example`](../../.env.example) → `.env`
2. Default local: leave storage disabled / stub (uploads refuse) unless you set:

```env
AZURE_STORAGE_ENABLED=true
AZURE_STORAGE_ACCOUNT_NAME=sandraartdevstorage
AZURE_STORAGE_ACCOUNT_KEY=<key-from-azure-portal>
```

### Get the account key

1. portal.azure.com → storage account → **Access keys**
2. Copy **key1** into `AZURE_STORAGE_ACCOUNT_KEY`
3. Account name → `AZURE_STORAGE_ACCOUNT_NAME` (services do **not** use a connection-string env var)

## Azure / production

| Variable | Notes |
|---|---|
| `AZURE_STORAGE_ENABLED` | **`true`** on artwork + commission App Services |
| `AZURE_STORAGE_ACCOUNT_NAME` / `AZURE_STORAGE_ACCOUNT_KEY` | Key Vault: `blob-account-name` / `blob-account-key` |
| `AZURE_CDN_ENDPOINT` | **Do not set** |

Full App Setting tables: [env-production.md](env-production.md). First deploy: [env-production-checklist.md](env-production-checklist.md).

## Related

- [azure-resources.md](azure-resources.md)
- [artwork-service.md](artwork-service.md)
- [image-delivery.md](image-delivery.md)
