# Production deploy handoff for cloud devops

**To:** Cloud / Azure owner  
**From:** Owen (PM and frontend)  
**Date:** 2026-07-26  
**Repo:** `sandras-art`  

This is a full brief for getting **production** correct. It expands notes from recent bug-fix and stack work. Read it end to end before changing App Settings or the deploy workflow.

**First-deploy checkbox list:** [env-production-checklist.md](env-production-checklist.md) (Key Vault refs + smoke verify). Canonical env tables: [env-production.md](env-production.md).

You have **free rein** to push and open pull requests into **`develop`** and **`main`**. Fix what you need. Coordinate with the team in chat when you merge to `main` so nobody is surprised by a prod cut.

## Azure access (blocking)

Right now **only cloud devops** can see the **prod** resource group and its resources. The rest of the team (including Owen) does **not** have access. That is not workable for a shared capstone handoff.

**Please grant the full team access** to the prod resource group (`sandras-art-prod-rg`) and the prod App Services, Postgres, storage, Key Vault, and related resources under it. Same idea for **dev** if anyone still lacks it. Contributor or an equivalent role that can read App Settings, logs, and deployments is enough for day-to-day checks. Keep secret write and Key Vault officer rights as tight as you need, but the team must be able to open the portal, confirm settings, and help debug without pinging one person for every click.

Until that access exists, others cannot verify prod themselves after your deploys.

Canonical env tables still live in [env-production.md](env-production.md). This handoff explains **what is broken today**, **what changed in code**, and **how to prove payments work**.

---

## 1. What changed recently (why prod needs a careful pass)

A large bug-fix and cleanup pass landed across frontend and all Spring services. Expect many small behavior fixes once the right bits are actually deployed.

**CDN is gone.** Do not provision or wire Azure CDN (or Front Door) for images. Catalog and commission reference photos are **Azure Blob only**. Direct Blob URLs. Do **not** set `AZURE_CDN_ENDPOINT`. See [image-delivery.md](image-delivery.md).

**Tech stack moved to current LTS lines** where the team could. Backend builds and CI use **Java 21** (not Java 25). Frontend deploy uses **Node 22**. Keep Azure build agents and local tooling on those lines.

**New shared library: `libs/common-payment`.** Artwork-service and commission-service both depend on it for Stripe Checkout session helpers. The root Maven reactor includes it. **`azure-deploy.yml` installs `common-security`, `common-ai`, and `common-payment` for artwork and commission jobs.**

**Env vars must be set on purpose in Azure.** Many local defaults in `.env.example` are unsafe or wrong for prod. If a value is blank or left as a localhost default, services fall back to stub or local URLs and prod looks “half working.”

**Studio settings (AI key and Instagram token)** talk to **Azure Key Vault** through auth-service. If the vault URI is set but the App Service identity cannot read or write secrets, the desk shows soft failures (often **502**). That matches “access denied” and Studio settings or desk AI assist that feel broken.

**Shop payments can look successful in the browser while no order exists.** Checkout success page copy is soft. The real finalize path is the **Stripe webhook**. If webhook signing or order-service hops are wrong, the customer never sees an order under Account. This must work in prod when Stripe and App Settings are correct.

---

## 2. How deploy works today

Workflow file: `.github/workflows/azure-deploy.yml`

| Git branch | What Azure gets |
|---|---|
| Push to `develop` | Dev and Staging App Services |
| Push to `main` | Prod App Services |

App Service name pattern (Canada Central resource groups `sandras-art-*-rg`):

| Piece | Dev | Staging | Prod |
|---|---|---|---|
| Frontend | `sandras-art-dev-frontend` | `sandras-art-staging-frontend` | `sandras-art-prod-frontend` |
| Gateway | `sandras-art-dev-gateway` | `sandras-art-staging-gateway` | `sandras-art-prod-gateway` |
| Artwork | `sandras-art-dev-artwork` | `sandras-art-staging-artwork` | `sandras-art-prod-artwork` |
| Commission | `sandras-art-dev-commission` | `sandras-art-staging-commission` | `sandras-art-prod-commission` |
| Auth | `sandras-art-dev-auth` | `sandras-art-staging-auth` | `sandras-art-prod-auth` |
| Order | `sandras-art-dev-order` | `sandras-art-staging-order` | `sandras-art-prod-order` |

Publish profiles for staging use secrets `AZURE_WEBAPP_PUBLISH_PROFILE_STAGING_*` (frontend, artwork, commission, auth, gateway, order). Optional Actions var `STAGING_GATEWAY_API_URL` overrides the default staging gateway base for the frontend rebuild on `develop`.

Public browser traffic should hit the **gateway** only for APIs (`…/api/v1/…`). Internal paths such as `/api/v1/orders/internal` and `/api/v1/auth/internal/**` are **denied on the gateway** on purpose. Peer services call those URLs on the **direct** App Service hostnames.

---

## 3. Critical gaps to fix in CD (do these first)

### 3.1 Frontend API URLs (BFF + gateway)

`NEXT_PUBLIC_API_URL` is **build-time only** and should be **`/api/v1`** (same-origin BFF). Absolute gateway URLs must not be baked into the client bundle.

`INTERNAL_API_URL` is the absolute gateway `…/api/v1` used by RSC and the BFF proxy. Pass it at **build** (standalone) and keep it as an Azure App Setting for **runtime**.

The workflow now:

1. Builds with `NEXT_PUBLIC_API_URL=/api/v1` and `INTERNAL_API_URL=<dev gateway>` (deployed on `develop`)
2. Rebuilds with staging gateway as `INTERNAL_API_URL` (`vars.STAGING_GATEWAY_API_URL` or default) for **`sandras-art-staging-frontend`**
3. On `main`, builds with `INTERNAL_API_URL` from **`vars.PROD_GATEWAY_API_URL`** then deploys **`sandras-art-prod-frontend`**

**Cloud must set** GitHub Actions repository variable **`PROD_GATEWAY_API_URL`** to `https://<prod-gateway-host>/api/v1` before merging to `main`. Optionally set **`PROD_SITE_URL`** and **`STAGING_GATEWAY_API_URL`**. The prod build fails fast if `PROD_GATEWAY_API_URL` is empty. See [httponly-bff.md](httponly-bff.md).

### 3.2 Install `libs/common-payment` in artwork and commission jobs

In `.github/workflows/azure-deploy.yml`, artwork and commission jobs install:

- `libs/common-security`
- `libs/common-ai`
- `libs/common-payment`

Auth, gateway, and order jobs do not need `common-payment` unless their POMs start depending on it.

`backend-ci.yml` already path-filters `libs/common-payment/**` so CI notices payment-lib changes.

### 3.3 CORS on the gateway

If `GATEWAY_CORS_ORIGIN_PATTERNS` is set, it **replaces** the property defaults entirely. Include every real frontend origin you need (prod, and localhost only if you still use them against that gateway). Missing the prod frontend origin causes browser calls to fail with CORS errors.

---

## 4. App Settings that must not keep local or stub defaults

Full tables: [env-production.md](env-production.md). Highlights that break prod when left wrong:

| Variable | Safe prod expectation | Bad outcome if wrong |
|---|---|---|
| `APP_PAYMENTS_ALLOW_STUB` | Unset or `false` | Stub “payments” without real Stripe |
| `STRIPE_SECRET_KEY` | Real live or intentional test key on **artwork** and **commission** | No real Checkout |
| `STRIPE_WEBHOOK_SECRET` | Matching `whsec_…` per webhook endpoint | Signature fail. No order. No paid commission |
| `STRIPE_SUCCESS_URL` | `https://<prod-frontend>/checkout/success` | Redirects to localhost |
| `STRIPE_CANCEL_URL` | `https://<prod-frontend>/checkout/cancel` | Same |
| `ORDER_SERVICE_URL` (on **artwork-service**) | **Direct** order App Service base URL (not gateway) | Shop webhook cannot create orders |
| `INTERNAL_SERVICE_SECRET` | Same strong secret on auth, artwork, commission, order, **and frontend** | Internal hops and Instagram token fetch fail |
| `JWT_SECRET` | Same secret on auth, artwork, commission, order, **and frontend** | JWT validation fails across services |
| `AZURE_STORAGE_ENABLED` | `true` on artwork and commission | Uploads refuse |
| `AZURE_CDN_ENDPOINT` | **Do not set** | Conflicts with Blob-only decision |
| `EMAIL_ENABLED` | `true` with real `GMAIL_*` | No reset or notification mail |
| `FRONTEND_BASE_URL` | Public prod site URL (backend email links) | Broken links in email |
| `APP_SWAGGER_ENABLED` | Unset or `false` | OpenAPI exposed |
| `APP_AUTH_ALLOW_PERMISSIVE` | Unset or `false` | Weakens live JWT enabled checks |
| Gateway service URLs | Internal App Service URLs for artwork, commission, auth, order | Routing to nowhere |
| `AUTH_ACCOUNT_STATUS_URL` | Auth **direct** hostname `…/api/v1/auth/internal/account-status` (not gateway). Helper: `tools/set-account-status-appsettings.ps1` | Soft-disable checks break; `/orders/my` and `/commissions/my` return 401 |
| Postgres URLs or passwords | Real Azure Postgres DBs (`artwork_db`, `commission_db`, `auth_db`, `order_db`) | Failures or accidental local patterns |

Frontend **runtime** App Settings still needed:

- `AUTH_SERVICE_URL` (auth App Service, for Instagram settings hop)  
- `INTERNAL_SERVICE_SECRET` (same shared secret)

Do not rely on Flyway **seed** emails or seed passwords in production. Create real admin accounts. Seed passwords were removed from markdown on purpose. They live only in Flyway SQL for local and shared non-prod use.

---

## 5. Azure Key Vault (Studio settings AI key and Instagram)

Auth-service stores OpenRouter and Instagram secrets in Key Vault (`openrouter-api-key`, `instagram-access-token`). Desk UI: **Studio settings**.

**Required:**

1. `AZURE_KEY_VAULT_URI` set on **auth-service** to the vault URL  
2. Managed Identity on the auth App Service  
3. Role assignments so that identity can **get and set** those secrets (Secrets User alone is not enough for save. Officer or equivalent write access is needed for Studio “Save”)  
4. Prefer Key Vault references for other secrets in App Settings where the team already planned that pattern  

**Symptom map:**

| Situation | Typical result |
|---|---|
| Vault URI blank | Studio load or save soft-fails (often **503** style messaging) |
| URI set but identity or RBAC wrong | Soft-fail **502**. Copy about studio secrets not loading or saving |
| Transient vault or network errors | Same **502** path in `KeyVaultSecretStore` |

If Studio settings or desk AI assist is not working, check auth App Service identity and Key Vault access first. Then confirm Studio settings can load and save a masked key. Homepage Instagram also needs the frontend runtime secret hop to auth internal Instagram settings.

Do not put OpenRouter or Instagram tokens in root `.env` for Azure. Desk + Key Vault is the supported path.

---

## 6. Stripe and webhooks (why orders go missing)

### Flow (shop)

1. Customer starts Checkout from a shop piece (`POST /api/v1/artworks/:id/checkout` via gateway).  
2. Stripe hosts payment.  
3. Browser returns to `/checkout/success`. **That page alone does not create the order.**  
4. Stripe calls **`POST /api/v1/payments/webhook`** on the **gateway** (artwork-service).  
5. Artwork verifies the signature with `STRIPE_WEBHOOK_SECRET`.  
6. Artwork calls **order-service** at `{ORDER_SERVICE_URL}/api/v1/orders/internal` with header `X-Internal-Secret`.  
7. Order row is created. Piece is marked sold. Customer sees it under **Account / Orders**. Admin sees it under **Orders**.

### Flow (commission offer pay)

- Webhook path: **`POST /api/v1/commissions/payments/webhook`**  
- Commission-service updates status (for example to In Progress) when signature and session match.

### Stripe Dashboard setup for prod

Create (or update) webhook endpoints aimed at the **prod gateway**:

| Purpose | URL |
|---|---|
| Shop | `https://<prod-gateway>/api/v1/payments/webhook` |
| Commission | `https://<prod-gateway>/api/v1/commissions/payments/webhook` |

Subscribe at least to **`checkout.session.completed`**.  
Put each endpoint’s signing secret into the matching service App Setting as `STRIPE_WEBHOOK_SECRET`.  
Use **live** keys for real money, or keep **test** keys only if this environment is still a dress rehearsal. Do not mix live Checkout with a test webhook secret.

**Order-service must be up** and share `INTERNAL_SERVICE_SECRET` with artwork-service. Local debugging often forgot `order-service`. Prod can fail the same way if `ORDER_SERVICE_URL` still points at localhost or the wrong host.

---

## 7. Payment acceptance test (do this after settings)

Use a **customer** account (not a seed admin). Prefer a fresh sign-up on prod or dev.

1. Confirm artwork and order App Settings for Stripe, webhook secret, `ORDER_SERVICE_URL`, and `INTERNAL_SERVICE_SECRET`.  
2. Confirm Stripe Dashboard shows **2xx** deliveries to the shop webhook URL after a test pay.  
3. Buy an available shop piece with price greater than zero.  
4. On Stripe Checkout (test mode), pay with card **`4242 4242 4242 4242`**, any future expiry, any CVC, any postal code.  
5. Land on `/checkout/success`. Treat that as “Stripe took the card,” not “order exists.”  
6. Open **Account / Orders**. The new order should list the piece and amount.  
7. Open **Admin / Orders**. Same order should appear. Piece should show sold in shop or listings as designed.  
8. Optional second path: admin sends a commission offer. Customer pays. Webhook moves the request to paid or In Progress. Customer account request detail reflects that.

If success page is fine but Account Orders is empty, debug webhook delivery and order-service logs first. Do not assume the frontend is wrong.

### Quick check when prod testing shows “paid but no admin order”

Same symptoms for guest and signed-in shoppers usually mean the webhook → order hop failed (not an auth gap):

| Symptom | Meaning |
|---|---|
| `/checkout/success` looks fine | Stripe took the card only. Order is not created here. |
| Piece still **Available** (not Sold) | Artwork never finished “create order then mark sold.” |
| Empty **Admin / Orders** and dashboard Recent orders | `shop_orders` row never written (or order-service list is down). |
| No confirmation email | Either no order row, or `EMAIL_ENABLED` / Gmail SMTP soft-failed after create. |
| Commission paid in Stripe but admin still Awaiting Payment / Unpaid | Commission webhook (`/api/v1/commissions/payments/webhook`) did not run `markPaid`. |

**Checklist (prod Azure + Stripe Dashboard):**

1. Stripe → Developers → Webhooks: shop URL `https://<prod-gateway>/api/v1/payments/webhook` and commission URL `https://<prod-gateway>/api/v1/commissions/payments/webhook` both show recent **2xx** (not 4xx/5xx) for `checkout.session.completed`.  
2. Artwork App Settings: `STRIPE_WEBHOOK_SECRET` = **shop** endpoint signing secret; `ORDER_SERVICE_URL` = **direct** `https://sandras-art-prod-order-…` origin (not gateway, not localhost); `INTERNAL_SERVICE_SECRET` matches order-service; `APP_PAYMENTS_ALLOW_STUB` unset/false.  
3. Commission App Settings: its own `STRIPE_WEBHOOK_SECRET` for the **commission** endpoint.  
4. Order, commission, auth: `EMAIL_ENABLED=true` and valid `GMAIL_*`.  
5. Artwork logs: `[STRIPE WEBHOOK]` then `[ORDER CLIENT]` success; order App Service up.  
6. Re-test one shop purchase and one commission offer payment; confirm admin lists + Sold / In Progress + Paid activity.

Local reference (same idea, different hosts): [stripe-local.md](stripe-local.md).

---

## 8. Java, Node, and libraries

- **Java 21** for every Spring service and shared lib. Do not bump agents or App Service stacks to Java 25.  
- **Node 22** for frontend CI and deploy (already in the workflow).  
- Maven installs before packaging services that need them:

  - `libs/common-security` (almost everything)  
  - `libs/common-ai` (artwork and commission)  
  - `libs/common-payment` (installed in artwork and commission CD jobs)

Root `pom.xml` already lists `common-payment` in the reactor. Local README expects `./mvnw install -DskipTests` in that module. Mirror that in Azure.

---

## 9. Databases and Flyway

Four databases: `artwork_db`, `commission_db`, `auth_db`, `order_db`.  
Flyway runs on service startup. **Never edit or delete existing `V*.sql` files.** Add a new versioned migration for any schema change.

Prod should use strong DB passwords and real Azure Postgres connection strings. Do not copy `localdev123` from local Docker docs.

---

## 10. Suggested work order

1. Grant the **whole team Azure access** to `sandras-art-prod-rg` (and dev if missing). See the Azure access section at the top.
2. Set GitHub Actions **`PROD_GATEWAY_API_URL`** (required) and optionally **`PROD_SITE_URL`** / **`STAGING_GATEWAY_API_URL`** before the next deploys.  
3. Confirm staging publish-profile secrets (`AZURE_WEBAPP_PUBLISH_PROFILE_STAGING_*`) are present in GitHub Actions.  
4. Set or audit **prod App Settings** against [env-production.md](env-production.md). Kill stubs and localhost URLs.  
5. Set **CORS** so the prod frontend origin is allowed.  
6. Wire **Key Vault** identity and RBAC for auth-service. Prove Studio settings load and save.  
7. Configure **Stripe** live or test keys, success or cancel URLs, and both webhook endpoints with matching secrets.  
8. Confirm **order-service** URL and shared internal secret from artwork.  
9. Run the **4242** shop order test and confirm the order in the customer account.  
10. Smoke admin desk (requests, orders, listings, users) and customer account after deploy.  
11. Document the real prod hostnames next to the App Service names if they are still missing from [environment-urls.md](environment-urls.md).

---

## 11. Useful paths in the repo

| Topic | Path |
|---|---|
| Deploy workflow | `.github/workflows/azure-deploy.yml` |
| **Prod env handoff checklist** (first deploy) | [`env-production-checklist.md`](env-production-checklist.md) |
| Prod env tables | `docs/ops/env-production.md` |
| Blob only (no CDN) | `docs/ops/image-delivery.md` |
| Azure resource plan | `docs/ops/azure-resources.md` |
| Branching | `docs/ops/branching.md` |
| Stripe local checklist | `docs/ops/stripe-local.md` |
| Instagram and Key Vault notes | `docs/ops/instagram-feed.md` |
| What the product already wires | `agents/implementation-status.md` |
| Shared payment lib | `libs/common-payment` |
| Root Maven reactor | `pom.xml` |
| BFF frontend App Settings script | `tools/set-bff-frontend-appsettings.ps1` |
| Account-status App Settings (order/commission 401) | `tools/set-account-status-appsettings.ps1` |
| Artwork publish profile + Playwright ops checklist | `tools/print-ops-cd-checklist.ps1` |

---

## 12. Authority for this handoff

You may **push** and open **pull requests** to **`develop`** and **`main`** to land CD and Azure configuration fixes. Prefer PRs with a short summary of App Setting or workflow changes so the rest of the team can follow. Do not commit real secrets or `.env` files. Prefer Key Vault and GitHub Secrets or Variables for anything sensitive.

Also unlock **portal access** for the team on prod (and dev if needed). Git access alone is not enough if nobody else can open the prod resource group.

If something in this brief conflicts with an older ADR (for example payment docs that still say there is no shared payment library), **trust the current code and this handoff**. Update the stale doc when you have a moment.

Questions on product behavior (desk, checkout, account) can go to Owen. Questions on Azure resource layout can stay with cloud devops ownership of this file and [azure-resources.md](azure-resources.md).

---

*Handoff version 1.0. Written for the post bug-fix and Blob-only cutover.*
