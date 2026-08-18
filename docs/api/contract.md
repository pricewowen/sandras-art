# MVP API Contract — Sandra Armstrong

**Project:** Capstone Project - Sandra Armstrong (PROJ-3)  
**Epic:** Discovery, Architecture & API Planning  
**Author:** Shiyun Li  
**Version:** 2.0.0  
**Stack:** Spring Boot 3.5 · Java 21 · PostgreSQL · Flyway · Azure Blob Storage · Gmail SMTP · Stripe  
**Last updated:** 2026-07-30  
**Postman Collection:** [`docs/postman/collection.json`](../postman/collection.json)

---

> **Document status:** Handover contract aligned with current code. **Gateway** is the public Spring entry (`…/api/v1`). The Next.js browser uses a same-origin BFF (`/api/v1` + `/api/auth/*`) that proxies to the gateway with an HttpOnly JWT (see [httponly-bff.md](../ops/httponly-bff.md)). Database-per-service (**4 DBs**: artwork, commission, auth, order). Payments are **Stripe Checkout** (not Helcim). Public reviews are **not** in MVP.
>
> Postman uses collection variable `{{baseUrl}}` (default local gateway). Point it at Azure Dev / Staging / Prod gateway `…/api/v1` when testing those environments.

---

## Base URL

All **Postman / service / BFF-upstream** traffic goes through the **API gateway**. The browser does not call microservices or the gateway host directly; it uses the Next BFF. Internal services are not called directly from the frontend.

| Environment | URL |
|---|---|
| Local Dev (gateway) | `http://localhost:8082/api/v1` |
| Local Dev (browser BFF) | `http://localhost:3000/api/v1` |
| Azure Dev (Canada Central) | `https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1` |
| Azure Staging | App Service `sandras-art-staging-gateway` — `…/api/v1` (set Postman `{{baseUrl}}` / Actions `STAGING_GATEWAY_API_URL`) |
| Azure Prod | App Service `sandras-art-prod-gateway` — `…/api/v1` (set Postman `{{baseUrl}}` / Actions `PROD_GATEWAY_API_URL`) |

### Gateway routing (local)

| Path prefix | Internal service | Port |
|---|---|---|
| `/api/v1/artworks/**` | artwork-service | 8080 |
| `/api/v1/payments/**` | artwork-service (Stripe shop webhook) | 8080 |
| `/api/v1/commissions/**` | commission-service | 8081 |
| `/api/v1/auth/**` | auth-service | 8083 |
| `/api/v1/admin/**` | auth-service | 8083 |
| `/api/v1/orders/**` | order-service | 8084 |
| `/api/v1/health` | artwork-service (health) | 8080 |

---

## Authentication

JWT confirmed (ADR-001). Protected routes require:

```
Authorization: Bearer <JWT_TOKEN>
```

- **Issuance:** `auth-service` signs tokens via `libs/common-security` on `POST /auth/login` or `POST /auth/register`.
- **Validation:** Each service validates JWTs via `JwtAuthFilter` / `libs/common-security`. The gateway routes only; it does not issue or validate JWTs. Soft-disabled accounts are rejected via a live `enabled` check (auth DB on auth-service; `GET /auth/internal/account-status` on other services).
- **Roles:** `ADMIN`, `SUPER_ADMIN`, `CUSTOMER` — included as `role` claim in JWT payload and returned in the login response body.
- **Email normalization:** `normalizeEmail` (trim + lowercase) applied on register, login, and forgot-password.
- **Sign-up terms:** Frontend requires an `acceptedTerms` checkbox (Terms + Privacy). It is **UI-only** — not part of `RegisterRequest` and not sent to the API.
- **Role enforcement:** artwork-service and commission-service write routes require `ADMIN` or `SUPER_ADMIN` role (PROJ-227/229 ✅).
- **Internal paths (not public):** Gateway returns **404** (prefix match) for `/api/v1/auth/internal/`, `/api/v1/orders/internal`, and `/api/v1/commissions/internal`. Call those only service-to-service with `X-Internal-Secret`.

Token expiry: 24 hours. Secrets stored in Azure Key Vault.

---

## Email Notifications

Gmail SMTP (`noreply.sandrasart@gmail.com`) configured in auth-service, commission-service, and order-service.

| Event | Recipient | Template |
|---|---|---|
| Customer registration | Customer | Welcome email with site URL |
| Commission submitted | Sandra (admin) | New commission details |
| Admin offer / decline sent | Customer | Offer or decline message with reference # |
| Commission offer sent | Customer | Offer amount + link to pay / accept |
| Commission paid / started | Customer | Payment received; work in progress |
| Commission Closed | Customer | Decline notification |
| Forgot password | Customer | Reset link (expires 1 hour) |

Default: Gmail SMTP (`GMAIL_USERNAME` / `GMAIL_APP_PASSWORD`) on auth, commission, and order. Each can disable sends with `EMAIL_ENABLED=false`.

---

## Error Responses

All admin/protected endpoints return errors in the standard `ApiResponse` shape:

```json
{"success": false, "data": null, "message": "<description>"}
```

| Status | When | Example message |
|---|---|---|
| 400 | Validation failure | `"Password must be at least 8 characters"` |
| 401 | Missing or invalid JWT | `"Unauthorized"` |
| 403 | Insufficient role | `"Forbidden — ADMIN role required"` |
| 404 | Resource not found | `"Artwork not found"` |
| 409 | Duplicate resource | `"Email already registered"` |

---

## Endpoints

### 1. Auth

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/auth/login` | Public | Shared login for admin and customer — returns JWT with `role` claim | ✅ |
| POST | `/auth/register` | Public | Customer self-registration — returns 409 on duplicate email | ✅ |
| POST | `/auth/forgot-password` | Public | Send password reset email — always returns 200 to prevent enumeration | ✅ |
| POST | `/auth/reset-password` | Public | Reset password using token from email — token expires in 1 hour | ✅ |
| GET | `/auth/me` | JWT | Current customer or admin profile | ✅ |
| PATCH | `/auth/me` | JWT | Update profile (customer/admin: first/last name; admin also phone). Email never changes here | ✅ |
| POST | `/auth/me/email-change` | JWT (CUSTOMER / ADMIN) | Request email change (password + new email); sends confirm link | ✅ |
| POST | `/auth/confirm-email-change` | Public (token) | Confirm email change; customer path fans out ownership to order + commission services then issues JWT | ✅ |
| PATCH | `/auth/me/password` | JWT | Change password (requires current password; rejects same-as-current) | ✅ |
| DELETE | `/auth/me` | JWT (CUSTOMER / ADMIN) | Soft-disable own account (`enabled=false`). SUPER_ADMIN rejected | ✅ |

**POST `/auth/login` — Request Body**

```json
{
  "email": "customer@example.com",
  "password": "password123"
}
```

**POST `/auth/login` — Response**

```json
{
  "success": true,
  "data": {
    "token": "<JWT>",
    "role": "CUSTOMER",
    "expiresIn": "24h"
  },
  "message": "Login successful"
}
```

**Role routing after login:**
- `ADMIN` / `SUPER_ADMIN` → redirect to `/admin/dashboard`
- `CUSTOMER` → redirect to `/`

**POST `/auth/register` — Request Body**

```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "password": "password123"
}
```

> `acceptedTerms` is validated on the frontend only and is **not** included in `RegisterRequest`. Email is normalized (trim + lowercase) before persistence.

**POST `/auth/forgot-password` — Request Body**

```json
{
  "email": "jane@example.com"
}
```

**POST `/auth/reset-password` — Request Body**

```json
{
  "token": "<token-from-email>",
  "newPassword": "newpassword123"
}
```

Rejects when the new password matches the current hash. Token is single-use and expires in 1 hour.

**POST `/auth/me/email-change` and `POST /auth/confirm-email-change` — Notes**

- Profile `PATCH /auth/me` never changes email. Use the email-change pair instead.
- Customer confirm: auth calls order-service and commission-service `POST …/internal/reassign-email` **before** committing the new email (fail-closed). Auth needs direct `ORDER_SERVICE_URL` + `COMMISSION_SERVICE_URL` and matching `INTERNAL_SERVICE_SECRET`.
- After a successful confirm, `GET /orders/my` and `GET /commissions/my` still match JWT email and stay linked because commerce rows were reassigned.

---

### 2. Admin — User Management

All endpoints require `SUPER_ADMIN` JWT.

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| GET | `/admin/users` | SUPER_ADMIN | List all admin accounts (includes disabled) | ✅ |
| POST | `/admin/users` | SUPER_ADMIN | Create new admin or super admin account | ✅ |
| PATCH | `/admin/users/:id` | SUPER_ADMIN | Disable account or reset password | ✅ |
| DELETE | `/admin/users/:id` | SUPER_ADMIN | Soft delete — sets `enabled: false`, account preserved in DB | ✅ |
| GET | `/admin/customers` | ADMIN / SUPER_ADMIN | List all customer accounts (includes disabled) | ✅ |
| GET | `/admin/customers/:id` | ADMIN / SUPER_ADMIN | Get one customer account | ✅ |
| PATCH | `/admin/customers/:id` | ADMIN / SUPER_ADMIN | Partial update: `enabled`, optional `emailVerified`, optional profile fields. Login needs both enabled and verified. Admin verify does not resend welcome email | ✅ |
| DELETE | `/admin/customers/:id` | ADMIN / SUPER_ADMIN | Soft delete — sets `enabled: false`, account preserved in DB | ✅ |

> **Soft delete:** DELETE endpoints set `enabled: false` rather than removing the record. Disabled accounts cannot log in. Data is preserved for audit purposes.

---

### 3. Admin — AI Assistance + Studio settings

OpenRouter-backed drafts for admin review only; customers never see AI output.
API key is rotated from **Desk → Studio settings** (`GET/PATCH /admin/settings/ai`). Stored in **Azure Key Vault** (`openrouter-api-key`). Instagram Graph token uses the same vault (`instagram-access-token`). Shared HTTP clients live in `libs/common-ai`.

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| GET | `/admin/settings/ai` | ADMIN / SUPER_ADMIN | OpenRouter key status (`configured`, `source`) | ✅ |
| PATCH | `/admin/settings/ai` | SUPER_ADMIN | Rotate OpenRouter key in Key Vault | ✅ |
| GET | `/admin/settings/instagram` | ADMIN / SUPER_ADMIN | Instagram token status (`configured`, `source`) | ✅ |
| PATCH | `/admin/settings/instagram` | ADMIN / SUPER_ADMIN | Rotate Instagram Graph token in Key Vault | ✅ |
| POST | `/admin/settings/instagram/extend` | ADMIN / SUPER_ADMIN | Meta `refresh_access_token` then save token to Key Vault | ✅ |
| POST | `/admin/ai/describe` | ADMIN / SUPER_ADMIN | Generate draft artwork description and style | ✅ |
| POST | `/admin/ai/commission-check/:publicPath` | ADMIN / SUPER_ADMIN | Detect missing commission details | ✅ |
| GET | `/admin/ai/commission-summary/:publicPath` | ADMIN / SUPER_ADMIN | Summarize commission request | ✅ |
| POST | `/admin/ai/commission-draft-reply/:publicPath` | ADMIN / SUPER_ADMIN | Draft accept/decline customer message (`decision`, optional `offerAmount`) | ✅ |

> Desk AI assist is always available when a key is present (no enable toggle). Internal fetch: `GET /auth/internal/ai-settings` → `{ apiKey, enabled: true }` with `X-Internal-Secret` (gateway returns 404 for `/internal/**`).

---

### 4. Artworks

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| GET | `/artworks` | Public | Paged artwork list with browse filters + sort | ✅ |
| GET | `/artworks/facets` | Public | Price/date bounds + facet counts for browse sidebar | ✅ |
| GET | `/artworks/taxonomy` | Public | Used category / material / style names (active catalog) for admin pickers | ✅ |
| GET | `/artworks/search` | Public | Short free-text hit list for header search | ✅ |
| GET | `/artworks/:id` | Public | Get single artwork with images | ✅ |
| POST | `/artworks` | ADMIN / SUPER_ADMIN JWT | Create new artwork + upload images to Azure Blob | ✅ |
| PUT | `/artworks/:id` | ADMIN / SUPER_ADMIN JWT | Update artwork metadata; optional new image | ✅ |
| DELETE | `/artworks/:id` | ADMIN / SUPER_ADMIN JWT | Delete artwork, its DB rows, and Blob images | ✅ |
| POST | `/artworks/:id/checkout` | Public | Initiate Stripe checkout for shop purchase | ✅ — `StripePaymentAdapter` when `stripe.secret-key` set; `LoggingPaymentAdapter` stub otherwise |
| POST | `/payments/webhook` | Public (Stripe signature) | Shop `checkout.session.completed` → create order via order-service internal + mark sold | ✅ |

**GET `/artworks` — Query Parameters**

| Param | Description |
|---|---|
| `listing` | Filter by channel: `portfolio` or `shop` |
| `category` | Exact category (`wall-art`, `table`, or Title Case freeform). Repeatable or comma-separated |
| `medium` | Exact match on a material name (case-insensitive). Repeatable or comma-separated |
| `style` | Exact match on a style name (case-insensitive). Repeatable or comma-separated |
| `shopStatus` | Shop inventory: `available` or `sold` |
| `q` | Free-text tokens (AND) across title, description, materials, styles |
| `minPrice`, `maxPrice` | Inclusive CAD price bounds |
| `from`, `to` | Inclusive `dateCreated` day bounds (`YYYY-MM-DD`) |
| `shape` | `rectangle` or `circle` |
| `w`, `h`, `d` | Max width / height / diameter in `unit` (piece must fit; rectangle may rotate) |
| `unit` | Dimension unit: `in` (default), `cm`, or `ft` |
| `sort` | `newest` (default), `oldest`, `price-asc`, `price-desc` |
| `page` | Zero-based page index (default 0) |
| `size` | Items per page (default 12) |

Soft-deleted rows are always excluded. Shop lists sort available before sold, then the chosen `sort`.

**GET `/artworks/facets` — Query Parameters**

Same filter params as list (no `page` / `size`). Response `data`:

| Field | Description |
|---|---|
| `priceMin`, `priceMax` | Bounds for the listing type alone (ignores price/date filters so sliders stay full-range) |
| `dateMin`, `dateMax` | `YYYY-MM-DD` bounds for the listing type alone |
| `totalMatches` | Rows matching the full current filter set |
| `categoryCounts`, `mediumCounts`, `styleCounts`, `statusCounts` | Maps of value → count under the current filter set (`statusCounts` uses `shopStatus` when `listing=shop`; material/style counts are per tag from joins) |

**GET `/artworks/search` — Query Parameters**

| Param | Description |
|---|---|
| `q` | Free-text query (blank → empty list) |
| `limit` | Max hits (default 10, capped at 20) |

Returns a list of artworks (both listings) matching `q`, newest first. No listing filter.
Free-text tokens AND-match public catalog fields (title, description, material names, style names, category, size columns, shape, dim unit, listing type, shop/status, id, price, `dateCreated` date forms). Soft-delete metadata is not searchable.

---

### 5. Commissions

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/commissions` | Public | Submit a commission request — sends email to Sandra | ✅ |
| GET | `/commissions` | ADMIN / SUPER_ADMIN JWT | Get all commission requests with pagination and status filter | ✅ |
| GET | `/commissions/my` | CUSTOMER / ADMIN / SUPER_ADMIN JWT | Get commissions owned by the authenticated email (stays linked after email-change fan-out) | ✅ |
| GET | `/commissions/my/:id` | CUSTOMER / ADMIN / SUPER_ADMIN JWT | Get one commission owned by the authenticated email (404 otherwise) | ✅ |
| POST | `/commissions/internal/reassign-email` | Internal (`X-Internal-Secret`) | Auth confirm-email-change: reassign `commission_requests.email` old → new (gateway 404) | ✅ |
| GET | `/orders/my` | CUSTOMER / ADMIN / SUPER_ADMIN JWT | Get shop orders matching the authenticated customer email (stays linked after email-change fan-out) | ✅ |
| GET | `/orders/my/:id` | CUSTOMER / ADMIN / SUPER_ADMIN JWT | Get one shop order owned by the authenticated customer email (404 otherwise) | ✅ |
| POST | `/orders/internal` | Internal (`X-Internal-Secret`) | Artwork Stripe webhook: create shop order (gateway 404) | ✅ |
| POST | `/orders/internal/reassign-email` | Internal (`X-Internal-Secret`) | Auth confirm-email-change: reassign `shop_orders.email` old → new (gateway 404) | ✅ |
| GET | `/commissions/:id` | ADMIN / SUPER_ADMIN JWT | Get single commission detail | ✅ |
| POST | `/commissions/:id/offer` | ADMIN / SUPER_ADMIN JWT | Exact CAD offer + message → `Awaiting Payment`; emails customer with pay link | ✅ |
| PATCH | `/commissions/:id/status` | ADMIN / SUPER_ADMIN JWT | Reject → `Closed` + message; sends status email (`Accept` removed — use offer) | ✅ |
| POST | `/commissions/:id/reopen` | ADMIN / SUPER_ADMIN JWT | Closed → `New`, or `Awaiting Payment` when an unpaid offer remains; no email | ✅ |
| POST | `/commissions/:id/checkout` | CUSTOMER / ADMIN / SUPER_ADMIN JWT (owner email) | Pay full `offer_amount`; Stripe Checkout when key set; stub marks paid → `In Progress` | ✅ |
| POST | `/commissions/payments/webhook` | Public (Stripe signature) | `checkout.session.completed` → `paid_at` + `In Progress` (idempotent) | ✅ |

**Commission statuses:** `New`, `Awaiting Payment`, `In Progress`, `Closed`. Legacy `Accepted` migrated to `In Progress` (Flyway V21).

**Workflow:** Admin **Send offer** (exact CAD) → customer pays full offer → `In Progress`. Decline closes the request. Admin **Reopen** undoes Closed back to `New` or `Awaiting Payment` (unpaid offer kept); paid `In Progress` cannot reopen. There is no separate `POST /commissions/:id/reply` — admin message text is set via offer or status (decline) only.

**POST `/commissions` notes:** `phone` is optional. No `city` / `province` / postal fields — fulfillment uses `fulfillmentMethod` plus optional `addressLine1` / `addressLine2` when dropoff.

**GET `/commissions` — Query Parameters**

| Param | Description |
|---|---|
| `status` | Filter by status: `New`, `Awaiting Payment`, `In Progress`, `Closed` |
| `page` | Page number (default 0) |
| `size` | Items per page (default 20) |

**GET `/commissions/my` — Notes**
- Requires `hasAnyRole(CUSTOMER, ADMIN, SUPER_ADMIN)` (matched by authenticated email)
- Returns commissions matched by the authenticated email
- Sorted newest first
- After `POST /auth/confirm-email-change`, auth fans out old → new email on commission (and order) rows so history does not disappear

**GET `/commissions/my/:id` and `GET /orders/my/:id` — Notes**
- Requires `hasAnyRole(CUSTOMER, ADMIN, SUPER_ADMIN)`
- Ownership by authenticated email; otherwise **404** (not 403)
- Security matchers use `/my/{id}` so CUSTOMER is not blocked by admin `/commissions/{id}` / `/orders/{id}` rules

---

### 6. Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health check |

---

## Non-Functional Requirements (NFR)

| Requirement | Target |
|---|---|
| API response time (p95) | < 500ms |
| Max image upload size | 10MB |
| CORS | Frontend origin only — API gateway (`apps/api-gateway`) |
| HTTPS | Required in production (Azure TLS) |
| Commission rate limiting | 5 requests / IP / hour |
| JWT token expiry | 24 hours |
| Secrets management | Azure Key Vault |
| Region | Canada Central (PIPEDA compliant) |
| Email | Gmail SMTP (`GMAIL_USERNAME` / `GMAIL_APP_PASSWORD`) |
| Payment | Stripe — shop and commission acceptance checkout live when `STRIPE_SECRET_KEY` set; logging stub only when `APP_PAYMENTS_ALLOW_STUB=true` (commission stub marks paid immediately). |

---

## PostgreSQL Schema (database-per-service)

### `auth_db` (auth-service)

**`admin` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `first_name` | VARCHAR(100) | Not null |
| `last_name` | VARCHAR(100) | Not null |
| `admin_email` | VARCHAR(254) | Not null, unique — login identifier |
| `admin_password_hash` | VARCHAR(255) | Not null |
| `admin_phone` | VARCHAR(20) | Not null |
| `role` | VARCHAR(20) | `ADMIN` or `SUPER_ADMIN` — default `ADMIN` |
| `enabled` | BOOLEAN | Default true — soft delete sets to false |
| `created_at` | TIMESTAMP | Default now() |
| `updated_at` | TIMESTAMP | Default now() |

**`customer` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `first_name` | VARCHAR(100) | Not null |
| `last_name` | VARCHAR(100) | Not null |
| `email` | VARCHAR(254) | Not null, unique |
| `password_hash` | VARCHAR(255) | Not null |
| `enabled` | BOOLEAN | Default true — soft delete sets to false |
| `created_at` | TIMESTAMP | Default now() |
| `updated_at` | TIMESTAMP | Default now() |

**`password_reset_tokens` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `customer_id` | BIGINT FK | References customer(id) ON DELETE CASCADE |
| `token` | VARCHAR(255) | Unique UUID |
| `expires_at` | TIMESTAMP | 1 hour from creation |
| `used` | BOOLEAN | Default false — true after reset |
| `created_at` | TIMESTAMP | Default now() |

### `artwork_db` (artwork-service)

**`artworks` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `title` | VARCHAR(150) | Not null |
| `description` | TEXT | Not null (non-blank; max 2000) |
| `dimensions` | VARCHAR(100) | Optional |
| `price` | NUMERIC(10,2) | Not null |
| `category` | VARCHAR(100) | Optional |
| `listing_type` | VARCHAR(20) | Default `portfolio` |
| `shop_status` | VARCHAR(20) | Optional — `available` or `sold` |
| `status` | VARCHAR(50) | Default `Available` |
| `date_created` | TIMESTAMP | Default now() |
| `date_updated` | TIMESTAMP | Default now() |

**`materials` / `styles` tables** — lookup names (`id`, unique `name`, `created_at`). Name CHECK: 2–100 chars; letters with optional space / hyphen / apostrophe separators (same rule as person names).

**`artwork_materials` / `artwork_styles`** — join tables (`artwork_id`, `material_id` / `style_id`). Create/update accept `materials` / `styles` string arrays (1–3 each required; Title Case; same charset as names). Response JSON exposes `materials` / `styles` as string arrays. Unused lookup rows are pruned when no active artwork links them. Description is required (non-blank, max 2000).

**Create/update multipart enums:** `type` = `wall-art` \| `table` \| Title Case freeform category (letters; same charset as materials/styles); `listingType` = `portfolio` \| `shop`; `shopStatus` = `available` \| `sold` (optional blank); `status` = `Available` \| `Sold` (optional blank).

**`artwork_images` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `artwork_id` | BIGINT FK | References artworks(id) |
| `image_url` | VARCHAR(500) | Azure Blob URL |
| `date_created` | TIMESTAMP | Default now() |

### `commission_db` (commission-service)

**`commission_requests` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `first_name` | VARCHAR(100) | Not null |
| `last_name` | VARCHAR(100) | Not null |
| `email` | VARCHAR(254) | Not null |
| `phone` | VARCHAR(20) | Optional (nullable) |
| `fulfillment_method` | VARCHAR(20) | `pickup` or `dropoff` |
| `address_line1` / `address_line2` | VARCHAR(200) | Optional; required in service when dropoff |
| `piece_type` | VARCHAR(100) | Not null |
| `dimensions` | VARCHAR(100) | Optional |
| `color_preferences` | TEXT | Optional |
| `style_preferences` | TEXT | Optional |
| `timeline` | VARCHAR(100) | Not null |
| `budget_range` | VARCHAR(50) | Optional |
| `description` | TEXT | Not null |
| `status` | VARCHAR(20) | Default `New` — `New`, `Awaiting Payment`, `In Progress`, `Closed` |
| `admin_reply` | TEXT | Optional |
| `offer_amount` | DECIMAL(10,2) | Optional — exact CAD offer (V21) |
| `offer_sent_at` | TIMESTAMP | Optional |
| `paid_at` | TIMESTAMP | Optional |
| `stripe_checkout_session_id` | VARCHAR(255) | Optional |
| `date_created` | TIMESTAMP | Not null |
| `date_updated` | TIMESTAMP | Not null |

Also: `commission_images` (Flyway V12) for reference image URLs.

### `order_db` (order-service)

Shop order persistence (Flyway V1–V5). Orders created via Stripe webhook after shop checkout; admin and customer order lists use this DB.

---

## Auth ADR — Decision: JWT

**Confirmed by Owen · 2026-05-20**

JWT via `Authorization: Bearer <token>` header. Token expiry 24 hours. Secret stored in Azure Key Vault.

See `docs/architecture/adr-auth.md` for full decision record.

---

## Payment ADR — Decision: Stripe

**Confirmed by Owen · 2026-07-14**

Stripe selected as payment provider. Canadian company, PIPEDA-compliant, native fee pass-through support. Adapter pattern in each service’s `PaymentConfig`: non-blank `stripe.secret-key` → `StripePaymentAdapter` (shop + commission checkout + webhooks); otherwise `LoggingPaymentAdapter` stub. Commission acceptance payment is the full offer amount (not a partial deposit %).

See `docs/architecture/adr-payment.md` for full decision record.

---

*Document version: 2.0.0 · Last updated: 2026-07-27*
