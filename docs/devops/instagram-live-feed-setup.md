# Instagram live feed setup

**Updated:** July 24, 2026

The homepage "From the studio" section pulls live posts from Instagram via the Instagram Graph API. Cards link to each post’s `permalink`. If the token is missing, expired, or the API fails, the section stays visible with an error notice (same pattern as offline shop “Studio originals”) — Open Instagram + Contact — instead of curated static media.

## Setup (Azure Key Vault + Studio settings)

Admins (ADMIN / SUPER_ADMIN) paste or rotate the long-lived Graph token in **Desk → Account → Studio settings**.

- Token is stored in **Azure Key Vault** as `instagram-access-token` (single source of truth).
- **Extend Instagram token** calls Meta `refresh_access_token` and updates Key Vault (including expiry when Meta returns `expires_in`).
- Homepage: Next.js server → auth `GET /auth/internal/instagram-settings` with `X-Internal-Secret` → Key Vault value.
- No `INSTAGRAM_ACCESS_TOKEN` env fallback.

### Local

1. Set `AZURE_KEY_VAULT_URI` in root `.env` (vault URI only).
2. `az login` and ensure Key Vault **Secrets User** (read) / **Secrets Officer** (Studio rotate).
3. In `apps/frontend/.env.local`: `AUTH_SERVICE_URL` + `INTERNAL_SERVICE_SECRET` (same as root).
4. Restart auth-service and frontend. Paste the token once in Studio settings.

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
