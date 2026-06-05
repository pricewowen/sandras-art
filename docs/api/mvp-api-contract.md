# MVP API Contract — Sandra's Art

**Project:** Capstone Project - Sandra's Art (PROJ-3)  
**Epic:** Discovery, Architecture & API Planning  
**Author:** Shiyun Li  
**Version:** 1.2.0  
**Stack:** Spring Boot 3.5 · Java 21 · PostgreSQL · Flyway · Azure Blob Storage  
**Sprint:** PROJ Sprint 1 · 2026-05-22 → 2026-06-05  

---

> **⚠️ Document Status: Draft — Updated to match Jasmeen's ERD v0.1 and Nikitha's Azure Resource Plan**
>
> | Pending Item | Owner | Affected Endpoints |
> |---|---|---|
> | ERD finalization | Jasmeen | All request / response fields |
> | Blob storage setup | Nikitha | `POST /artworks` |
> | Auth method confirmed | Team | JWT (ADR-001) |

---

## Base URL

| Environment | URL |
|---|---|
| Local Dev | `http://localhost:8080/api/v1` |
| Production (Azure — Canada Central) | `https://<app-name>.azurewebsites.net/api/v1` |

---

## Authentication

JWT confirmed (ADR-001). Protected routes require:

```
Authorization: Bearer <JWT_TOKEN>
```

Token expiry: 24 hours. Secrets stored in Azure Key Vault.

---

## Endpoints

### 1. Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Admin login, returns JWT token |
| POST | `/auth/logout` | Protected | Logout, invalidates token |
| POST | `/auth/register` | Public | Customer registration |
| POST | `/auth/customer/login` | Public | Customer login |

---

### 2. Artworks

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/artworks` | Public | Get artwork list with category filter and pagination |
| GET | `/artworks/:id` | Public | Get single artwork with images |
| POST | `/artworks` | Protected (Admin) | Upload new artwork + images to Azure Blob |
| PUT | `/artworks/:id` | Protected (Admin) | Update artwork details |
| DELETE | `/artworks/:id` | Protected (Admin) | Delete artwork and Blob images |

**GET `/artworks` — Query Parameters**

| Param | Description |
|---|---|
| `category` | Filter by category |
| `medium` | Filter by medium (e.g. Acrylic, Walnut) |
| `page` | Page number |
| `limit` | Items per page |

---

### 3. Artwork Images

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/artworks/:id/images` | Protected (Admin) | Upload additional image for an artwork |
| DELETE | `/artworks/:id/images/:imageId` | Protected (Admin) | Delete a specific artwork image |

---

### 4. Commissions

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/commissions` | Public / Customer | Submit a commission request |
| GET | `/commissions` | Protected (Admin) | Get all commission requests |
| GET | `/commissions/:id` | Protected (Admin) | Get single commission detail |
| PUT | `/commissions/:id/status` | Protected (Admin) | Update commission status |

---

### 5. Commission Images

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/commissions/:id/images` | Customer | Upload reference images for a commission |

---

### 6. Users (Customers)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users/:id` | Protected (Admin) | Get customer profile |
| GET | `/users` | Protected (Admin) | List all customers |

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
| CORS | Frontend origin only |
| HTTPS | Required in production (Azure TLS) |
| Commission rate limiting | 5 requests / IP / hour |
| JWT token expiry | 24 hours |
| Secrets management | Azure Key Vault |
| Region | Canada Central (PIPEDA compliant) |

---

## PostgreSQL Schema (Jasmeen ERD v0.1)

Physical columns use **`snake_case`** in Flyway (`apps/artwork-service/src/main/resources/db/migration/V1__init_schema.sql`). JSON API responses use **`camelCase`** — see [mvp-database-schema-v0.1.md](../database/mvp-database-schema-v0.1.md) for the full mapping table.

**`admin` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `admin_username` | VARCHAR(100) | Not null, unique |
| `admin_email` | VARCHAR(254) | Not null, unique |
| `admin_password_hash` | VARCHAR(255) | Not null |
| `admin_phone` | VARCHAR(20) | Not null |

**`users` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `user_first_name` | VARCHAR(100) | Not null |
| `user_last_name` | VARCHAR(100) | Not null |
| `user_email` | VARCHAR(254) | Not null, unique |
| `user_password_hash` | VARCHAR(255) | Not null |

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
| `date_created` | TIMESTAMP | Default now() |
| `date_updated` | TIMESTAMP | Default now() |

**`artwork_images` table**

| Column | Type | Notes |
|---|---|---|
| `id` | BIGSERIAL PK | Auto increment |
| `artwork_id` | BIGINT FK | References artworks(id) |
| `image_url` | VARCHAR(500) | Azure Blob URL |
| `date_created` | TIMESTAMP | Default now() |

**`commissions` table**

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

*Document version: 1.2.0 · Last updated: 2026-06-02 · Author: Shiyun Li*
