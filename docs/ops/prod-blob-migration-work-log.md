# Production blob alignment — work log

**Purpose:** Professional record of aligning production catalog/reference image URLs with the production Blob account.  
**Date:** 2026-08-02  
**Environment:** Production (`sandras-art-prod-rg`)

---

## Problem

Production App Settings for artwork and commission services already targeted the **production** storage account (`sandraartprodstorage`), with containers **`artworks`** and **`references`**.

Persisted image URLs in PostgreSQL still referenced the **development** storage host (`sandraartdevstorage`). New uploads would land in production storage, while existing catalog and commission reference rows continued to serve development Blob URLs.

---

## Azure resources involved

| Resource | Name |
|----------|------|
| Production storage | `sandraartprodstorage` |
| Development storage | `sandraartdevstorage` |
| Containers (both accounts) | `artworks`, `references` |
| Postgres server | `sandras-art-prod-db` |
| Databases updated | `artwork_db`, `commission_db` |

No CDN endpoint is used; delivery is direct Blob URL only (see [image-delivery.md](image-delivery.md)).

---

## Verification (before changes)

| Check | Result |
|-------|--------|
| Prod artwork/commission `AZURE_STORAGE_ACCOUNT_NAME` | `sandraartprodstorage` |
| Dev artwork/commission account | `sandraartdevstorage` |
| `AZURE_CDN_ENDPOINT` | Not set (correct) |
| Containers on both accounts | `artworks` and `references` present |
| Prod `artworks` object count | 0 |
| Dev `artworks` object count | 10 |
| Dev `references` object count | 3 |
| Public gateway artwork payload hosts | `sandraartdevstorage` |

---

## Step 1 — Copy blobs (development → production)

Async copy of existing objects into the production account, preserving paths.

| Container | Production before | Production after |
|-----------|-------------------|------------------|
| `artworks` | 0 | 10 |
| `references` | 0 | 3 |

**Unchanged:** App Settings, storage account keys, App Service plans, Always On, JWT, Key Vault secret values.

---

## Step 2 — Additive Flyway migrations (repository)

Existing `V*.sql` files were **not** edited. New versioned scripts were added:

| Service | File | Effect |
|---------|------|--------|
| artwork-service | `V28__rewrite_dev_blob_urls_to_prod.sql` | Rewrite `artwork_images.image_url` host |
| commission-service | `V30__rewrite_dev_blob_urls_to_prod.sql` | Rewrite `commission_images.image_url` host |

Version numbers follow the current `frontend` branch (artwork already had `V26`/`V27`; commission already had `V29`).

Each script performs an idempotent `UPDATE … REPLACE(…)` limited to rows still using the development Blob host. A second run updates zero rows.

---

## Step 3 — Production SQL apply

The same rewrite was applied on production so URLs switch without waiting for a full service redeploy.

| Database / table | Development-host URLs before | Rows updated | Remaining development-host | Production-host after |
|------------------|------------------------------|--------------|----------------------------|------------------------|
| `artwork_db.artwork_images` | 160 | 160 | 0 | 160 |
| `commission_db.commission_images` | 51 | 51 | 0 | 51 |

Post-check via gateway artworks API: sample Blob hosts were **`sandraartprodstorage` only**.

Connectivity required a temporary Postgres firewall allow for the operator client IP; the temporary rule was removed afterward.

**Unchanged:** auth/order databases, App Settings, account keys, schema structure (no drops/alters beyond URL text).

---

## Deploy note

After the next artwork and commission service deploys that include `V28` / `V30`, Flyway will record those versions. Because the `WHERE` clause only matches development hosts, re-application is a no-op on production (URLs were already rewritten).

---

## Explicitly out of scope

- Custom domain / DNS binding  
- AI / OpenRouter Key Vault configuration  
- ACR → AKS cutover  
- Storage account key rotation (recommended separately if keys were ever exposed in local logs)

---

## Operator checklist (portal)

1. `/` → `sandraartprodstorage` → Containers → confirm `artworks` and `references`.  
2. Artwork App Service → Configuration → `AZURE_STORAGE_ACCOUNT_NAME` = production account.  
3. Gateway `GET /api/v1/artworks` → image URLs use `sandraartprodstorage`.  
4. Explain Flyway: additive versions only; historical migrations remain immutable.

---

## Related

- [blob-setup.md](blob-setup.md)  
- [image-delivery.md](image-delivery.md)  
- [env-production.md](env-production.md)  
- [azure-resources.md](azure-resources.md)  
