# Instagram live feed setup

**Updated:** July 24, 2026

The homepage "From the studio" section pulls live posts from Instagram via the Instagram Graph API. Cards link to each post’s `permalink`. If the token is missing, expired, or the API fails, the section stays visible with an error notice (same pattern as offline shop “Studio originals”) — Open Instagram + Contact — instead of curated static media.

## Setup (Azure Key Vault + Studio settings)

Admins (ADMIN / SUPER_ADMIN) paste or rotate the long-lived Graph token in **Desk → Account → Studio settings**.

- Token is stored in **Azure Key Vault** as `instagram-access-token` (single source of truth).
- **Extend Instagram token** calls Meta `refresh_access_token` and updates Key Vault (including expiry when Meta returns `expires_in`).
- Homepage: Next.js server → auth `GET /auth/internal/instagram-settings` with `X-Internal-Secret` → Key Vault value, or local `INSTAGRAM_ACCESS_TOKEN` from root `.env` when set.
- Local: `INSTAGRAM_ACCESS_TOKEN` in root `.env` is the supported fallback (never set that App Setting in Azure).

### Local

1. Put `INSTAGRAM_ACCESS_TOKEN=...` in the **repo-root** `.env` (auth-service loads it; do not put the token in the frontend).
2. In `apps/frontend/.env.local`: `AUTH_SERVICE_URL` + `INTERNAL_SERVICE_SECRET` (same secret as root `.env`).
3. Restart **auth-service** and the frontend. Homepage → auth `GET /auth/internal/instagram-settings` → uses the root `.env` token when Key Vault is slow or unavailable.
4. Optional: set `AZURE_KEY_VAULT_URI` + `az login` if you prefer Studio settings / vault over the local env token.

### Azure

Auth App Service Managed Identity needs Key Vault get/set. Frontend App Settings: `AUTH_SERVICE_URL` + `INTERNAL_SERVICE_SECRET`. Prefer rotating via Studio settings on the deployed desk.

## The accounts involved

- **Instagram:** `@sandraarmstrong_art` (Business account)
- **Facebook Page:** "Sandra Armstrong"
- **Facebook Developer app:** "Sandra Armstrong Feed"

## Generating a new token (if Extend fails)

1. [developers.facebook.com](https://developers.facebook.com) → app → Instagram API → Generate token
2. Paste into **Studio settings**

## Code locations

- `apps/frontend/src/lib/data/resolveInstagramAccessToken.ts` — auth internal → Key Vault
- `apps/frontend/src/lib/data/fetchLiveInstagramPosts.ts` — Graph fetch
- `apps/frontend/src/app/admin/settings/page.tsx` — Studio settings UI
- `apps/auth-service` — Key Vault SecretStore + `/admin/settings/instagram` + internal endpoint
