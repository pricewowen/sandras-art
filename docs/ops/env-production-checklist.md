# Production environment handoff checklist

**Project:** Sandra Armstrong  
**Tickets:** PROJ-254 / PROJ-317  
**Last updated:** 2026-07-27  

Use this checklist on **first production deploy** (and when auditing prod App Settings). Canonical variable tables and Key Vault **secret names** live in [env-production.md](env-production.md). Deep ops context (Stripe webhooks, CD gaps, Azure access) lives in [deploy-handoff.md](deploy-handoff.md).

**Six deployables:** frontend, api-gateway, artwork-service, commission-service, auth-service, order-service.

> Never commit secret values to git. Examples use placeholders only (`.env.example` files).

---

## Local vs production (quick)

| | Local | Production (Azure) |
|---|---|---|
| Config source | Repo-root `.env` + `apps/frontend/.env.local` | App Settings + Key Vault references |
| Templates | [`.env.example`](../../.env.example), [`apps/frontend/.env.example`](../../apps/frontend/.env.example); per-service `apps/*/.env.example` are **docs-only** | [env-production.md](env-production.md) |
| Key Vault | Not required | Required for secrets; Studio OpenRouter/Instagram via auth + vault URI |

---

## 1. Preconditions

- [ ] Whole team can open prod resource group `sandras-art-prod-rg` (App Services, Postgres, storage, Key Vault) — see [deploy-handoff.md](deploy-handoff.md)
- [ ] GitHub Actions variable **`PROD_GATEWAY_API_URL`** set to `https://<prod-gateway>/api/v1` (required before `main` frontend build)
- [ ] Optional: **`PROD_SITE_URL`** for sitemap/robots
- [ ] No real secrets in the repo; only `.env.example` templates committed
- [x] CD installs `libs/common-payment` for artwork + commission jobs

---

## 2. Create / verify Key Vault secrets

Store **values** in Key Vault using the **names** from [env-production.md](env-production.md). Confirm each exists:

### Shared

- [ ] `jwt-secret`
- [ ] `internal-service-secret`
- [ ] `gmail-username` / `gmail-app-password`
- [ ] `blob-account-name` / `blob-account-key`
- [ ] `stripe-secret-key` / `stripe-webhook-secret` (artwork + commission; webhook secrets must match Dashboard endpoints)

### Per-database (four DBs)

- [ ] `artwork-db-url` / `artwork-db-username` / `artwork-db-password`
- [ ] `commission-db-url` / `commission-db-username` / `commission-db-password`
- [ ] `auth-db-url` / `auth-db-username` / `auth-db-password`
- [ ] `order-db-url` / `order-db-username` / `order-db-password`

### Gateway upstreams

- [ ] `gateway-artwork-service-url`
- [ ] `gateway-commission-service-url`
- [ ] `gateway-auth-service-url`
- [ ] `gateway-order-service-url`
- [ ] `order-service-url` (direct hostname for **artwork-service** → order internal create, and **auth-service** email-change fan-out)
- [ ] `commission-service-url` (direct hostname for **auth-service** email-change fan-out)

### Studio (written by auth-service at runtime)

- [ ] Vault ready for `openrouter-api-key` and `instagram-access-token` (auth identity needs **get and set**)

---

## 3. Managed identity and RBAC

- [ ] System-assigned (or user-assigned) managed identity enabled on all **six** App Services
- [ ] Each identity can **get** secrets it references via App Setting Key Vault references
- [ ] **auth-service** identity can **get and set** Studio secrets (`openrouter-api-key`, `instagram-access-token`)
- [ ] `AZURE_KEY_VAULT_URI` set on **auth-service** to the vault URL (plain App Setting, not a secret value paste)

---

## 4. Wire App Setting Key Vault references

For each secret App Setting, use:

`@Microsoft.KeyVault(SecretUri=https://<vault-name>.vault.azure.net/secrets/<secret-name>/)`

Map per service using [env-production.md](env-production.md). Plain (non-secret) settings to set as values:

### All Spring services that need them

- [ ] `EMAIL_ENABLED=true` (auth, commission, order)
- [ ] `FRONTEND_BASE_URL=https://<prod-frontend>` (auth, commission, order)
- [ ] `AZURE_STORAGE_ENABLED=true` (artwork, commission)
- [ ] `AUTH_ACCOUNT_STATUS_URL=https://<prod-auth>/api/v1/auth/internal/account-status` (artwork, commission, order — **direct** auth host, not gateway)
- [ ] `APP_SWAGGER_ENABLED` unset or `false`
- [ ] `APP_AUTH_ALLOW_PERMISSIVE` unset or `false`

### Artwork + commission payments

- [ ] `STRIPE_SUCCESS_URL` / `STRIPE_CANCEL_URL` point at **prod** frontend checkout paths
- [ ] `APP_PAYMENTS_ALLOW_STUB` unset or `false`
- [ ] Artwork: `ORDER_SERVICE_URL` = **direct** order App Service URL (Key Vault or plain)

### Auth email-change fan-out

- [ ] Auth: `ORDER_SERVICE_URL` = **direct** order App Service URL (same value as artwork)
- [ ] Auth: `COMMISSION_SERVICE_URL` = **direct** commission App Service URL
- [ ] Auth: `INTERNAL_SERVICE_SECRET` matches order + commission (already required above)

### Gateway

- [ ] Upstream service URLs (KV refs or plain internal App Service URLs)
- [ ] `GATEWAY_CORS_ORIGIN_PATTERNS` includes the **prod frontend origin** (if set, it replaces defaults entirely)

### Frontend (runtime App Settings)

- [ ] `INTERNAL_API_URL` = absolute prod gateway `…/api/v1` (also baked at build; keep as App Setting for runtime)
- [ ] `AUTH_SERVICE_URL` = auth App Service URL (Instagram token hop)
- [ ] `INTERNAL_SERVICE_SECRET` = same shared secret as Spring services (KV ref preferred)

### Frontend (build-time — GitHub Actions)

- [ ] `NEXT_PUBLIC_API_URL=/api/v1` baked on `main`
- [ ] `INTERNAL_API_URL` from `PROD_GATEWAY_API_URL` during the prod frontend build
- [ ] Optional `NEXT_PUBLIC_SITE_URL` via `PROD_SITE_URL`

---

## 5. Hard “do not” list

- [ ] Do **not** set `APP_PAYMENTS_ALLOW_STUB=true` in Azure
- [ ] Do **not** leave localhost URLs on gateway upstreams, Stripe success/cancel, `FRONTEND_BASE_URL`, or `ORDER_SERVICE_URL`
- [ ] Do **not** set `AZURE_CDN_ENDPOINT` (Blob-only images — [image-delivery.md](image-delivery.md))
- [ ] Do **not** put OpenRouter or Instagram tokens in `.env` or plain App Settings — use Studio + Key Vault
- [ ] Do **not** enable Swagger or permissive account-status in prod
- [ ] Do **not** rely on Flyway seed admin passwords for production accounts

---

## 6. First-deploy verification

- [ ] Each App Service starts (no crash loop); check Log stream for datasource / JWT / Stripe stub refusals
- [ ] Public API via **gateway** (from Next server / BFF): `GET https://<prod-gateway>/api/v1/...`
- [ ] Frontend browser uses same-origin `/api/v1` BFF (`NEXT_PUBLIC_API_URL=/api/v1`); `INTERNAL_API_URL` App Setting points at prod gateway
- [ ] Admin sign-in works (HttpOnly cookie; real prod admin account, not seed docs)
- [ ] Artwork or commission image upload to Blob succeeds
- [ ] Desk → **Studio settings**: load and save OpenRouter / Instagram (no soft-fail 502/503)
- [ ] Stripe Dashboard: shop + commission webhook endpoints on **prod gateway** return **2xx** after a test pay
- [ ] Shop pay → Account / Orders shows the order (success page alone is not enough — see [deploy-handoff.md](deploy-handoff.md) § Stripe)
- [ ] Customer confirm-email-change keeps `/account/orders` and `/account/commissions` history (auth fan-out to order + commission)
- [ ] Homepage Instagram feed works when Studio token is present (or expected soft error if intentionally unset)
- [ ] Record real prod hostnames in [environment-urls.md](environment-urls.md) if still missing

---

## Related paths

| Topic | Path |
|---|---|
| Env var + KV name tables | [env-production.md](env-production.md) |
| Ops narrative / Stripe deep dive | [deploy-handoff.md](deploy-handoff.md) |
| Root local template | [`.env.example`](../../.env.example) |
| Per-service key lists (docs) | `apps/api-gateway/.env.example`, `apps/artwork-service/.env.example`, `apps/commission-service/.env.example`, `apps/auth-service/.env.example`, `apps/order-service/.env.example`, `apps/frontend/.env.example` |
| Local Stripe | [stripe-local.md](stripe-local.md) |
| Instagram / Studio | [instagram-feed.md](instagram-feed.md) |

---

*PROJ-254 / PROJ-317 · 2026-08-05*
