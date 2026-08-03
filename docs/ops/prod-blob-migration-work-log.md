# Prod blob / migration work log — Nikitha (DevOps)

**Date:** 2026-08-02  
**Owner:** Nikitha Kommidi  
**Context:** prod still using **dev** blob URLs / storage confusion. Team infra is Microsoft Azure (App Service + Postgres Flexible Server + Blob + ACR).



---

## Summary (one paragraph)

Prod App Settings for artwork/commission already pointed at **`sandraartprodstorage`**, with containers **`artworks`** and **`references`**. Catalog rows in Postgres still stored image URLs under **`sandraartdevstorage`**. We **copied** those blobs into prod storage, then **rewrote** URL text in the DBs (and added new Flyway files so future deploys stay consistent). Old migrations were **not** edited. Keys and App Settings were **not** rotated by this work.

---

## Microsoft Azure layout (your work)

| Piece | Prod resource | Notes |
|-------|---------------|--------|
| Resource group | `sandras-art-prod-rg` | Prod isolation |
| App Services | `sandras-art-prod-frontend`, `gateway`, `artwork`, `commission`, `auth`, `order` | Live traffic |
| Postgres | `sandras-art-prod-db` | DBs: `artwork_db`, `commission_db`, `auth_db`, `order_db` |
| Blob | `sandraartprodstorage` | Containers: `artworks`, `references` |
| Blob (dev twin) | `sandraartdevstorage` | Dev only; same container names |
| ACR | `sandrasartregistry` | Images for assignment; day-to-day = App Service |
| Key Vault | `sandras-art-prod-kv` | Secrets (JWT, OpenRouter, etc.) |

Keyboard tour: [instructor-keyboard-azure-tour.md](instructor-keyboard-azure-tour.md).

---

## What we verified (before changes)

| Check | Result |
|-------|--------|
| Prod artwork/commission `AZURE_STORAGE_ACCOUNT_NAME` | `sandraartprodstorage` |
| Dev artwork/commission account | `sandraartdevstorage` |
| `AZURE_CDN_ENDPOINT` | Not set (correct — Blob only) |
| Containers on prod + destorage | `artworks` + `references` both exist |
| Prod `artworks` blob count before copy | **0** |
| Dev `artworks` blob count | **10** |
| Dev `references` blob count | **3** |
| Public gateway artworks payload | Hosts were still `sandraartdevstorage` |
| `INTERNAL_SERVICE_SECRET` placeholder `dev-only-change-this-later` | **Not** present on checked prod apps (secret was set) |

Owen’s “dev env vars / destorage” complaint matched the **DB URL** issue more than the App Setting account name (settings were already prod).

---

## Step 1 — Blob copy only (done)

**Action:** Async copy DEV → PROD (same blob names/paths).

| Container | Before (prod) | After (prod) |
|-----------|---------------|--------------|
| `artworks` | 0 | 10 |
| `references` | 0 | 3 |

**Did not change:** App Settings, storage account keys, App Service plans, Always On, Flyway history, JWT.

**CLI pattern (manual replay):**

```powershell
# Keys stay in env for the session — do not paste into chat/docs
$env:PRODKEY = (az storage account keys list -g sandras-art-prod-rg -n sandraartprodstorage --query "[0].value" -o tsv)
$env:DEVKEY  = (az storage account keys list -g sandras-art-dev-rg  -n sandraartdevstorage  --query "[0].value" -o tsv)

az storage blob copy start-batch `
  --account-name sandraartprodstorage --account-key $env:PRODKEY `
  --destination-container artworks `
  --source-account-name sandraartdevstorage --source-account-key $env:DEVKEY `
  --source-container artworks

az storage blob copy start-batch `
  --account-name sandraartprodstorage --account-key $env:PRODKEY `
  --destination-container references `
  --source-account-name sandraartdevstorage --source-account-key $env:DEVKEY `
  --source-container references

$env:PRODKEY = $null; $env:DEVKEY = $null
```

**Portal (keyboard):** `/` → `sandraartprodstorage` → Containers → `artworks` / `references` → confirm blobs listed.

---

## Step 2 — New Flyway migrations (additive only)

**Rule:** Never edit or delete existing `V*.sql`. Add a new version.

| Service | New file | Purpose |
|---------|----------|---------|
| artwork-service | `V26__rewrite_dev_blob_urls_to_prod.sql` | `artwork_images.image_url` host rewrite |
| commission-service | `V29__rewrite_dev_blob_urls_to_prod.sql` | `commission_images.image_url` host rewrite |

These only `UPDATE … REPLACE(…)` where the URL still starts with the **dev** blob host. Safe to run twice (second time updates 0 rows).

They do **not** re-run V1–V25 / V1–V28. Flyway records the new version in `flyway_schema_history` when the service starts with that JAR.

---

## Step 3 — Prod URL rewrite (SQL)

**Intent:** Same SQL as the new migrations, applied on prod so images switch immediately (without waiting for a full CD cycle).

**Targets:**

- `artwork_db.artwork_images`
- `commission_db.commission_images`

**Transform:**

`https://sandraartdevstorage.blob.core.windows.net/…`  
→ `https://sandraartprodstorage.blob.core.windows.net/…`  

(plus legacy `sandrasartdev` host on artwork if any rows remain)

**Did not:** drop tables, change passwords, touch auth/order DBs, change App Settings.

**Status (2026-08-02): DONE on prod.**

| DB / table | Dev-host URLs before | Updated | Remaining dev | Prod-host URLs after |
|------------|----------------------|---------|---------------|----------------------|
| `artwork_db.artwork_images` | 160 | 160 | 0 | 160 |
| `commission_db.commission_images` | 51 | 51 | 0 | 51 |

Gateway sample after rewrite: blob hosts were **`sandraartprodstorage`** only (no destorage in the sample).

Temporary firewall rule `allow-nikitha-url-rewrite` was used for laptop `psql`, then removed.

**Manual SQL (Query Editor on `artwork_db`):**

```sql
UPDATE artwork_images
SET image_url = REPLACE(image_url,
  'https://sandraartdevstorage.blob.core.windows.net/',
  'https://sandraartprodstorage.blob.core.windows.net/')
WHERE image_url LIKE 'https://sandraartdevstorage.blob.core.windows.net/%';
```

**Manual SQL (`commission_db`):**

```sql
UPDATE commission_images
SET image_url = REPLACE(image_url,
  'https://sandraartdevstorage.blob.core.windows.net/',
  'https://sandraartprodstorage.blob.core.windows.net/')
WHERE image_url LIKE 'https://sandraartdevstorage.blob.core.windows.net/%';
```

**After apply — verify:**

```text
GET https://<prod-gateway>/api/v1/artworks?page=0&size=30
```

Blob hosts in JSON should be **`sandraartprodstorage`**, not destorage.

**If you apply SQL by hand before deploy:** next deploy still runs `V26`/`V29`; because the `WHERE` only matches destorage URLs, a second run is a no-op. That is fine.

---

## What was explicitly NOT done

- No Always On / plan SKU changes in this blob pass (those were earlier).
- No DNS / custom domain (waiting on Erin: `.ca` primary, `.com` redirect).
- No OpenRouter / AI Key Vault fix in this pass.
- No ACR → AKS cutover (App Service remains live path).
- No storage **key rotation** (recommend rotating later if keys ever appeared in local terminal logs).

---

## Manual checklist for instructor

1. `/` → `sandras-art-prod-rg` — show apps + `sandras-art-prod-db` + `sandraartprodstorage` + `sandrasartregistry`.  
2. Storage → containers **`artworks`** and **`references`**.  
3. Artwork App Service → Configuration → `AZURE_STORAGE_ACCOUNT_NAME` = prod account.  
4. Explain: Flyway owns schema; new `V26`/`V29` only rewrite URL host text.  
5. Optional: gateway artworks JSON shows `sandraartprodstorage`.

---

## Follow-ups (still open)

1. Commit/push `V26` (artwork) + `V29` (commission) on your branch and deploy so Flyway history matches.  
2. AI assist on prod (OpenRouter key in Key Vault via Admin → Settings).  
3. Custom domain when Erin sends DNS.  
4. Consider rotating storage account keys if they were exposed in a terminal session.

---

## Related docs

- [blob-setup.md](blob-setup.md)  
- [image-delivery.md](image-delivery.md)  
- [instructor-keyboard-azure-tour.md](instructor-keyboard-azure-tour.md)  
- [env-production.md](env-production.md)  
