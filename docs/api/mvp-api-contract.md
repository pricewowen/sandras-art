# MVP API Contract — Sandra's Art

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Epic:** Discovery, Architecture & API Planning  
**Author:** Shiyun Li  
**Version:** 1.6.0  
**Stack:** Spring Boot 3.5 · Java 21 · PostgreSQL · Flyway · Azure Blob Storage  
**Last updated:** 2026-07-02  

---

> **Document status:** Aligned with database-per-service architecture and API gateway entry (`:8082`).
>
> | Pending Item | Owner | Affected Endpoints |
> |---|---|---|
> | Payment ADR + Helcim stub (S4) | Shiyun | `POST /artworks/:id/checkout`, `POST /commissions/:id/payment` — PROJ-236 |
> | SendGrid email delivery | Nikitha | Commission reply notifications |

---

## Base URL

All browser and client traffic goes through the **API gateway**. Internal services are not called directly from the frontend.

| Environment | URL |
|---|---|
| Local Dev | `http://localhost:8082/api/v1` |
| Azure Dev (Canada Central) | `https://sandras-art-dev-gateway-d7aqgrg2f2awhwfn.canadacentral-01.azurewebsites.net/api/v1` |

### Gateway routing (local)

| Path prefix | Internal service | Port |
|---|---|---|
| `/api/v1/artworks/**` | artwork-service | 8080 |
| `/api/v1/commissions/**` | commission-service | 8081 |
| `/api/v1/auth/**` | auth-service | 8083 |
| `/api/v1/health` | artwork-service (health) | 8080 |

---

## Authentication

JWT confirmed (ADR-001). Protected routes require:

```
Authorization: Bearer <JWT_TOKEN>
```

- **Issuance:** `auth-service` signs tokens via `libs/common-security` on `POST /auth/login` (shared UI at frontend `/sign-in` for admin and customer; role claim in JWT).
- **Validation:** API gateway rejects invalid or missing tokens on protected routes; `artwork-service` and `commission-service` also validate via the shared library on admin endpoints.

Token expiry: 24 hours. Secrets stored in Azure Key Vault.

---

## Endpoints

### 1. Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login (admin or customer); returns JWT with role claim |
| POST | `/auth/logout` | Protected | Logout, invalidates token |
| POST | `/auth/register` | Public | Customer registration — **Sprint 5** (separate from sign-in UI) |
| POST | `/auth/customer/login` | Public | **Deprecated path** — use shared `POST /auth/login` + role claim if single endpoint |

---

### 2. Artworks

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/artworks` | Public | Get artwork list with category filter and pagination |
| GET | `/artworks/:id` | Public | Get single artwork with images |
| POST | `/artworks` | Protected (Admin) | Create new artwork + upload images to Azure Blob |
| PUT | `/artworks/:id` | Protected (Admin) | Update artwork metadata; optional new image replaces existing Blob images |
| DELETE | `/artworks/:id` | Protected (Admin) | Delete artwork, its DB rows, and Blob images |
| POST | `/artworks/:id/checkout` | Public | Initiate Helcim checkout for shop purchase — **planned S4** (PROJ-325) |

**GET `/artworks` — Query Parameters**

| Param | Description |
|---|---|
| `category` | Filter by category (`wall-art`, `table`, …) |
| `listing` | Filter by channel: `portfolio` or `shop` |
| `shopStatus` | Filter shop inventory: `available` or `sold` (use with `listing=shop`) |
| `medium` | Filter by medium (e.g. Acrylic, Walnut) |
| `page` | Page number (default 0) |
| `size` | Items per page (default 12) |

---

### 3. Artwork Images

| Method | Endpoint | Description |
|---|---|---|
| POST | `/artworks` | Accepts image files alongside metadata, uploads to Azure Blob |
| PUT | `/artworks/:id` | Optional new image replaces all existing images for that artwork |
| DELETE | `/artworks/:id` | Cascades to delete all associated image rows and Blob objects |

**Note:** Images are not a separate resource. They are handled inline.

---

### 4. Commissions

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/commissions` | Public | Submit a commission request | Implemented |
| GET | `/commissions` | Protected (Admin) | Get all commission requests | Implemented |
| GET | `/commissions/:id` | Protected (Admin) | Get single commission detail | Implemented |
| POST | `/commissions/:id/reply` | Protected (Admin) | Persist admin reply and notify customer | Implemented |
| PATCH | `/commissions/:id/status` | Protected (Admin) | Accept → `Accepted` or Reject → `Closed` | Implemented |
| POST | `/commissions/:id/payment` | Public | Initiate Helcim deposit after admin accepts — **planned S4** (PROJ-328) | Planned |

---

### 5. Commission Images

Not yet implemented. Planned for a future sprint.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/commissions/:id/images` | Customer | Upload reference images for a commission |

---

### 6. Users (Customers) — *out of MVP scope*

Guest commissions do not require customer accounts. No user-service exists yet. Endpoints retained for future scope only.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users/:id` | Protected (Admin) | Get customer profile — **deferred** |
| GET | `/users` | Protected (Admin) | List all customers — **deferred** |

---

### 7. Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health check |

**GET `/health` — Response Example**

```json
{"success":true,"data":{"service":"artwork-service","status":"UP"},"message":null}
```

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

---

## PostgreSQL Schema (database-per-service)

Physical columns use **`snake_case`** in each service's Flyway scripts. JSON API responses use **`camelCase`** — see [mvp-database-schema-v0.1.md](../database/mvp-database-schema-v0.1.md).

### `artwork_db` (artwork-service)

**`artworks` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `title` | VARCHAR(150) | Not null |
| `description` | TEXT | Optional |
| `dimensions` | VARCHAR(100) | Optional |
| `price` | NUMERIC(10,2) | Not null |
| `category` | VARCHAR(100) | Optional |
| `medium` | VARCHAR(100) | Not null |
| `listing_type` | VARCHAR(20) | Default `portfolio` — `portfolio` or `shop` |
| `shop_status` | VARCHAR(20) | Optional — `available` or `sold` (shop listings) |
| `style` | VARCHAR(100) | Optional |
| `status` | VARCHAR(50) | Default `Available` |
| `date_created` | TIMESTAMP | Default now() |
| `date_updated` | TIMESTAMP | Default now() |

**`artwork_images` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `artwork_id` | BIGINT FK | References artworks(id) |
| `image_url` | VARCHAR(500) | Azure Blob URL |
| `date_created` | TIMESTAMP | Default now() |

### `commission_db` (commission-service)

**`commission_requests` table** *(guest commission form)*

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `first_name` | VARCHAR(100) | Not null |
| `last_name` | VARCHAR(100) | Not null |
| `email` | VARCHAR(254) | Not null |
| `phone` | VARCHAR(20) | Not null |
| `city` | VARCHAR(100) | Not null |
| `province` | VARCHAR(100) | Optional — province / territory |
| `piece_type` | VARCHAR(100) | Not null |
| `dimensions` | VARCHAR(100) | Optional |
| `color_preferences` | TEXT | Optional |
| `style_preferences` | TEXT | Optional |
| `timeline` | VARCHAR(100) | Not null |
| `budget_range` | VARCHAR(50) | Optional |
| `description` | TEXT | Not null |
| `status` | VARCHAR(20) | Default `New` — allowed: `New`, `In Progress`, `Accepted`, `Closed` |
| `admin_reply` | TEXT | Optional — admin response text |
| `date_created` | TIMESTAMP | Not null |
| `date_updated` | TIMESTAMP | Not null |

### `auth_db` (auth-service)

**`admin` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `admin_username` | VARCHAR(100) | Not null, unique |
| `admin_email` | VARCHAR(254) | Not null, unique |
| `admin_password_hash` | VARCHAR(255) | Not null |
| `admin_phone` | VARCHAR(20) | Not null |

### Legacy ERD tables *(not in current Flyway)*

The original single-DB ERD included `users`, `commissions`, `commission_artwork`, and `commission_images`. MVP guest commissions use `commission_requests` instead.

**`commissions` table** *(legacy)*

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `customer_id` | BIGINT FK | References users(id) |
| `description` | TEXT | Not null |
| `medium` | VARCHAR(100) | Not null |
| `dimensions` | VARCHAR(100) | Optional |
| `budget_range` | VARCHAR(50) | Optional |
| `timeline` | VARCHAR(100) | Optional |
| `status` | VARCHAR(20) | Default 'pending' |
| `date_created` | TIMESTAMP | Default now() |
| `date_updated` | TIMESTAMP | Default now() |

**`commission_artwork` table (junction)**

| Column | Type | Notes |
|---|---|---|
| `commission_id` | BIGINT PK/FK | References commissions(id) |
| `artwork_id` | BIGINT PK/FK | References artworks(id) |

**`commission_images` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `commission_id` | BIGINT FK | References commissions(id) |
| `image_url` | VARCHAR(500) | Customer-uploaded reference image |
| `date_created` | TIMESTAMP | Default now() |

---

## Auth ADR — Decision: JWT

**Confirmed by Owen · 2026-05-20**

JWT via `Authorization: Bearer <token>` header. Token expiry 24 hours. Secret stored in Azure Key Vault.

See `docs/architecture/adr-auth.md` for full decision record.

---

*Document version: 1.5.0 · Last updated: 2026-06-23 · Author: Shiyun Li*