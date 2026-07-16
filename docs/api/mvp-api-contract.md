# MVP API Contract — Sandra's Art

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Epic:** Discovery, Architecture & API Planning  
**Author:** Shiyun Li  
**Version:** 1.8.0  
**Stack:** Spring Boot 3.5 · Java 21 · PostgreSQL · Flyway · Azure Blob Storage  
**Last updated:** 2026-07-14  
**Postman Collection:** [`docs/postman/Sandras-Art-MVP.postman_collection.json`](../postman/Sandras-Art-MVP.postman_collection.json)

---

> **Document status:** Aligned with database-per-service architecture and API gateway entry (`:8082`).
>
> | Pending Item | Owner | Affected Endpoints |
> |---|---|---|
> | Helcim checkout implementation (S4) | Shiyun | `POST /artworks/:id/checkout`, `POST /commissions/:id/payment` — PROJ-261 |
> | SendGrid email delivery | Nikitha | Commission reply notifications |
> | Customer reviews API (S4) | Shiyun | `POST /reviews`, `GET /reviews` — PROJ-265 |
> | AI review moderation (S4) | Anagha | Moderation hook on POST /reviews — PROJ-266 |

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
| `/api/v1/admin/**` | auth-service | 8083 |
| `/api/v1/health` | artwork-service (health) | 8080 |

---

## Authentication

JWT confirmed (ADR-001). Protected routes require:

```
Authorization: Bearer <JWT_TOKEN>
```

- **Issuance:** `auth-service` signs tokens via `libs/common-security` on `POST /auth/login` or `POST /auth/register` (shared UI at frontend `/sign-in`; role claim in JWT).
- **Validation:** API gateway rejects invalid or missing tokens on protected routes; `artwork-service` and `commission-service` also validate via the shared library on admin endpoints.
- **Roles:** `ADMIN`, `SUPER_ADMIN`, `CUSTOMER` — included as `role` claim in JWT payload.

Token expiry: 24 hours. Secrets stored in Azure Key Vault.

---

## Error Responses

All admin/protected endpoints return errors in the standard `ApiResponse` shape:

```json
{"success": false, "data": null, "message": "<description>"}
```

| Status | When | Example message |
|---|---|---|
| 400 | Validation failure (missing/invalid required field) | `"Password must be at least 8 characters"` |
| 401 | Missing or invalid JWT | `"Unauthorized"` |
| 403 | Insufficient role | `"Forbidden — insufficient role"` |
| 404 | Resource not found | `"Artwork not found"` |
| 409 | Duplicate resource | `"Email already registered"` |

---

## Endpoints

### 1. Auth

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/auth/login` | Public | Shared login for admin and customer — returns JWT with `role` claim | Implemented |
| POST | `/auth/register` | Public | Customer self-registration — returns 409 on duplicate email | Implemented |
| POST | `/auth/logout` | Protected | Logout, invalidates token | Deferred |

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
- `ADMIN` / `SUPER_ADMIN` → redirect to `/admin/commissions`
- `CUSTOMER` → redirect to `/account`

**POST `/auth/register` — Request Body**

```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "password": "password123"
}
```

---

### 2. Admin — User Management

All endpoints require `SUPER_ADMIN` JWT.

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| GET | `/admin/users` | SUPER_ADMIN | List all admin accounts | Implemented |
| POST | `/admin/users` | SUPER_ADMIN | Create new admin or super admin account | Implemented |
| PATCH | `/admin/users/:id` | SUPER_ADMIN | Disable account or reset password | Implemented |
| DELETE | `/admin/users/:id` | SUPER_ADMIN | Permanently delete admin account | Implemented |
| GET | `/admin/customers` | SUPER_ADMIN | List all customer accounts | Implemented |
| DELETE | `/admin/customers/:id` | SUPER_ADMIN | Permanently delete customer account | Implemented |

---

### 3. Artworks

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| GET | `/artworks` | Public | Get artwork list with category filter and pagination | Implemented |
| GET | `/artworks/:id` | Public | Get single artwork with images | Implemented |
| POST | `/artworks` | ADMIN JWT (multipart) | Create new artwork + upload images to Azure Blob | Implemented |
| PUT | `/artworks/:id` | ADMIN JWT (multipart) | Update artwork metadata; optional new image | Implemented |
| DELETE | `/artworks/:id` | ADMIN JWT | Delete artwork, its DB rows, and Blob images | Implemented |
| POST | `/artworks/:id/checkout` | Public | Initiate Helcim checkout for shop purchase | Planned S4 |

**GET `/artworks` — Query Parameters**

| Param | Description |
|---|---|
| `category` | Filter by category (`wall-art`, `table`, …) |
| `listing` | Filter by channel: `portfolio` or `shop` |
| `shopStatus` | Filter shop inventory: `available` or `sold` |
| `medium` | Filter by medium (e.g. Acrylic, Walnut) |
| `page` | Page number (default 0) |
| `size` | Items per page (default 12) |

---

### 4. Artwork Images

Images are not a separate resource — handled inline with artwork endpoints.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/artworks` | Accepts image files alongside metadata, uploads to Azure Blob |
| PUT | `/artworks/:id` | Optional new image replaces all existing images |
| DELETE | `/artworks/:id` | Cascades to delete all associated image rows and Blob objects |

---

### 5. Commissions

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/commissions` | Public | Submit a commission request | Implemented |
| POST | `/commissions/:id/images` | Public (New + 15 min window) | Upload reference photos (multipart, no watermark) | Implemented |
| GET | `/commissions` | ADMIN JWT | Get all commission requests with pagination and status filter | Implemented |
| GET | `/commissions/:id` | ADMIN JWT | Get single commission detail; transitions New → In Progress | Implemented |
| POST | `/commissions/:id/reply` | ADMIN JWT | Persist admin reply and notify customer | Implemented |
| PATCH | `/commissions/:id/status` | ADMIN JWT | Accept → `Accepted` or Reject → `Closed` | Implemented |
| POST | `/commissions/:id/payment` | Public | Initiate Helcim deposit after admin accepts | Planned S4 |

**GET `/commissions` — Query Parameters**

| Param | Description |
|---|---|
| `status` | Filter by status: `New`, `In Progress`, `Accepted`, `Closed` |
| `page` | Page number (default 0) |
| `size` | Items per page (default 20) |

---

### 6. Reviews (Sprint 4)

| Method | Endpoint | Access | Description | Status |
|---|---|---|---|---|
| POST | `/reviews` | CUSTOMER JWT | Submit a review for a commission or shop artwork | Planned S4 |
| GET | `/reviews` | Public | List published reviews with First L. display name | Planned S4 |

**POST `/reviews` — Request Body**

```json
{
  "rating": 5,
  "reviewText": "Beautiful piece, exactly what I wanted.",
  "commissionId": 3
}
```

- One review per customer per commission or artwork enforced (returns 409 on duplicate)
- Review status: `pending` → AI moderation → `published` or `rejected`
- Only `published` rows returned on GET

**GET `/reviews` — Response format**

```json
{
  "success": true,
  "data": [
    {
      "reviewerDisplayName": "Jane S.",
      "rating": 5,
      "reviewText": "Beautiful piece.",
      "reviewType": "COMMISSION",
      "createdAt": "2026-07-20T10:00:00"
    }
  ]
}
```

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
| `shop_status` | VARCHAR(20) | Optional — `available` or `sold` |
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

**`commission_requests` table**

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
| `role` | VARCHAR(20) | `ADMIN` or `SUPER_ADMIN` — default `ADMIN` |
| `enabled` | BOOLEAN | Default true |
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
| `enabled` | BOOLEAN | Default true |
| `created_at` | TIMESTAMP | Default now() |
| `updated_at` | TIMESTAMP | Default now() |

---

## Auth ADR — Decision: JWT

**Confirmed by Owen · 2026-05-20**

JWT via `Authorization: Bearer <token>` header. Token expiry 24 hours. Secret stored in Azure Key Vault.

See `docs/architecture/adr-auth.md` for full decision record.

---

*Document version: 1.8.0 · Last updated: 2026-07-14 · Author: Shiyun Li*
