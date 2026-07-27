# Image delivery — Blob only (no CDN)

**Do not add Azure CDN** (or Front Door / Akamai) for this project. Catalog and reference images are uploaded to Azure Blob Storage and served with **direct Blob URLs** only.

## Rules

- Do **not** set `AZURE_CDN_ENDPOINT` (or any CDN App Setting)
- Do **not** rewrite Blob URLs to `*.azureedge.net` / custom CDN hosts
- Do **not** provision a CDN profile for Sandra Armstrong in the shared Azure subscription for this capstone

## Current flow

```
Browser → Azure Blob Storage
https://<account>.blob.core.windows.net/artworks/...
https://<account>.blob.core.windows.net/references/...
```

Containers `artworks` and `references` are code constants. Services build the Blob client from account name + key.

## Related

- [blob-connection.md](blob-connection.md)
- [app-settings.md](app-settings.md)
- [dev-env-vars.md](dev-env-vars.md)
