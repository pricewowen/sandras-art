# MVP Database Schema (v0.1) — Sandra Armstrong

**Project:** Sandra Armstrong  
**Author:** Jasmeen Garcha  
**Version:** 0.4  
**Last updated:** 2026-07-27

> **Flyway is the source of truth** for DDL. Column tables below may lag migrations — prefer each service’s `src/main/resources/db/migration/` and [docs/api/contract.md](../api/contract.md) when they disagree. Auth and order table lists in this doc are incomplete relative to current Flyway (for example `app_settings`, email tokens, shipping fields).

Sandra Armstrong is an online platform where customers browse artwork and request custom commissions. The administrator manages artworks and commission requests.

**ERD:** [erd.svg](erd.svg) — physical **database-per-service** view (matches Flyway).

## Per-service databases (physical)

| Database | Service | Tables (implemented) |
|----------|---------|----------------------|
| `artwork_db` | artwork-service | `artworks`, `artwork_images` |
| `commission_db` | commission-service | `commission_requests`, `commission_images` |
| `auth_db` | auth-service | `admin`, `customer`, `password_reset_tokens` |
| `order_db` | order-service | `shop_orders` (and related order tables) |

**DDL source of truth:** each service's `src/main/resources/db/migration/`. See [database/README.md](../../database/README.md).

| Service | Scripts (as of 2026-07-23) |
|---------|----------------------------|
| artwork-service | See `apps/artwork-service/src/main/resources/db/migration/` (includes demo seed) |
| commission-service | See `apps/commission-service/src/main/resources/db/migration/` (includes demo seed) |
| auth-service | See `apps/auth-service/src/main/resources/db/migration/` (includes demo seed) |
| order-service | See `apps/order-service/src/main/resources/db/migration/` (includes demo seed) |

---

## Naming conventions

| Layer | Convention | Example |
|-------|------------|---------|
| **PostgreSQL columns** | `snake_case` | `artwork_id`, `date_created` |
| **Java entity fields** | `camelCase` | `artworkId`, `dateCreated` |
| **JSON API** | `camelCase` | `artworkId`, `dateCreated` |

Spring Boot Hibernate maps entity `camelCase` ↔ database `snake_case` automatically. **Document and Flyway migrations use physical `snake_case` column names.**

### Java / API mapping (common fields)

| DB column | Java / JSON field |
|-----------|-------------------|
| `id` | `id` or `artworkId` / `commissionId` in API responses *(see API contract)* |
| `first_name` | `firstName` |
| `last_name` | `lastName` |
| `date_created` | `dateCreated` |
| `date_updated` | `dateUpdated` |
| `artwork_id` | `artworkId` |
| `image_url` | `imageUrl` |
| `customer_id` | `customerId` |
| `budget_range` | `budgetRange` |
| `first_name` | `firstName` |

---

## `admin` (`auth_db`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `first_name` | VARCHAR(100) | NOT NULL |
| `last_name` | VARCHAR(100) | NOT NULL |
| `admin_email` | VARCHAR(254) | NOT NULL, UNIQUE — login identifier |
| `admin_password_hash` | VARCHAR(255) | NOT NULL |
| `admin_phone` | VARCHAR(20) | NOT NULL |
| `role` | VARCHAR(20) | `ADMIN` or `SUPER_ADMIN` — default `ADMIN` |
| `enabled` | BOOLEAN | Default true — soft delete sets to false |
| `created_at` | TIMESTAMP | Default now() |
| `updated_at` | TIMESTAMP | Default now() |

Default seed admin email: `admin@sandrasart.ca`.
Default seed super admin email: `dev@sandrasart.ca`.
Seed passwords live in auth-service Flyway migrations only (not documented in markdown).

---

## `customer` (`auth_db`)

Optional customer accounts (register / login / password reset).

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `first_name` | VARCHAR(100) | NOT NULL |
| `last_name` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(254) | NOT NULL, UNIQUE |
| `password_hash` | VARCHAR(255) | NOT NULL |
| `enabled` | BOOLEAN | Default true — soft delete sets to false |
| `created_at` | TIMESTAMP | Default now() |
| `updated_at` | TIMESTAMP | Default now() |

---

## `password_reset_tokens` (`auth_db`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK |
| `customer_id` | BIGINT | FK → `customer(id)` ON DELETE CASCADE |
| `token` | VARCHAR(255) | UNIQUE |
| `expires_at` | TIMESTAMP | 1 hour from creation |
| `used` | BOOLEAN | Default false |
| `created_at` | TIMESTAMP | Default now() |

---

## `artworks`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `title` | VARCHAR(150) | NOT NULL |
| `description` | TEXT | NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `price` | NUMERIC(10,2) | NOT NULL |
| `category` | VARCHAR(100) | NULL |
| `medium` | VARCHAR(100) | NOT NULL |
| `date_created` | TIMESTAMP | DEFAULT now(), NOT NULL |
| `date_updated` | TIMESTAMP | DEFAULT now(), NOT NULL |

Additional columns exist via later Flyway scripts (listing type, shop status, structured dimensions, soft delete, etc.). See artwork-service migrations.

---

## `artwork_images`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `artwork_id` | BIGINT | FK → `artworks(id)`, NOT NULL |
| `image_url` | VARCHAR(500) | NOT NULL |
| `date_created` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## `commission_requests` (implemented — `commission_db`)

Guest commission form submissions. Owned by commission-service.

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK |
| `first_name` | VARCHAR(100) | NOT NULL |
| `last_name` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(254) | NOT NULL |
| `phone` | VARCHAR(20) | NULL (optional — Flyway V6) |
| `city` | VARCHAR(100) | NOT NULL |
| `province` | VARCHAR(100) | NOT NULL on API (column added V9; required in DTO) |
| `piece_type` | VARCHAR(100) | NOT NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `color_preferences` | TEXT | NULL |
| `style_preferences` | TEXT | NULL |
| `timeline` | VARCHAR(100) | NOT NULL |
| `budget_range` | VARCHAR(50) | NULL |
| `description` | TEXT | NOT NULL |
| `status` | VARCHAR(20) | DEFAULT `'New'`, NOT NULL — `New`, `Awaiting Payment`, `In Progress`, `Closed` (Flyway V21; legacy `Accepted` → `In Progress`) |
| `admin_reply` | TEXT | NULL |
| `offer_amount` | DECIMAL(10,2) | NULL — exact CAD offer (V21) |
| `offer_sent_at` | TIMESTAMP | NULL |
| `paid_at` | TIMESTAMP | NULL |
| `stripe_checkout_session_id` | VARCHAR(255) | NULL |
| `date_created` | TIMESTAMP | NOT NULL |
| `date_updated` | TIMESTAMP | NOT NULL |

**Status values:** `New`, `Awaiting Payment`, `In Progress`, `Closed`.

---

## `commission_images` (implemented)

Customer-uploaded reference images (Azure `references` container URLs).

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `commission_id` | BIGINT | FK → `commission_requests(id)` ON DELETE CASCADE |
| `image_url` | VARCHAR(1024) | NOT NULL |
| `original_filename` | VARCHAR(255) | NULL |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 |
| `date_created` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## Commission form field mapping (wireframe + RFP → API)

Used by frontend commission form and `POST /commissions`. MVP stores flat fields on the request record (guest submit — no account required).

| Wireframe / RFP field | API field *(JSON, camelCase)* | Required |
|----------------------|-------------------------------|----------|
| First name | `firstName` | Yes |
| Last name | `lastName` | Yes |
| Email address | `email` | Yes |
| Phone | `phone` | **Optional** |
| City | `city` | Yes |
| Province | `province` | **Yes** (API `@NotBlank`) |
| Type of piece | `pieceType` | Yes |
| Dimensions (inches) | `dimensions` | Optional |
| Color / materials preferences | `colorPreferences` | Optional |
| Style preferences | `stylePreferences` | Optional |
| Timeline | `timeline` | Yes |
| Budget range | `budgetRange` | Required |
| Description | `description` | Yes |

When persisted to PostgreSQL, commission-service maps API fields to **`snake_case` columns** (e.g. `first_name`, `budget_range`). Admin inbox displays the same fields. **Send Reply** emails the address in `email`.

---

## Artwork admin form field mapping (Add Piece wireframe → API)

Used by admin artwork create/update UI.

| Wireframe field | API field *(camelCase)* | DB column *(snake_case)* | Notes |
|-----------------|-------------------------|--------------------------|-------|
| Title | `title` | `title` | Required |
| Type of piece | `category` | `category` | Wall Art, Tables, etc. |
| Width + Height | `dimensions` | `dimensions` | e.g. `36" x 24"` |
| Style | `style` | `style` | Optional |
| Status | `status` / `shopStatus` | listing / shop columns | Artwork availability; commission workflow uses `New`, `Awaiting Payment`, `In Progress`, `Closed` |
| Material | `medium` | `medium` | e.g. Maple |
| Image upload | `imageUrl` | `image_url` on `artwork_images` | Blob URL after upload |

---

## `commission_artwork` (aspirational — not in Flyway)

Allows a commission to reference multiple artworks. **Not implemented.**

| Column | Type | Constraints |
|--------|------|-------------|
| `commission_id` | BIGINT | PK, FK → `commissions(id)`, NOT NULL |
| `artwork_id` | BIGINT | PK, FK → `artworks(id)`, NOT NULL |

---

## Relations between tables

| Association | Meaning | Multiplicity |
|-------------|---------|--------------|
| Admin ↔ Artwork | Admin manages artwork | 0..* ↔ 1..1 |
| Artwork ↔ ArtworkImage | Artwork has images | 0..* ↔ 1..1 |
| CommissionRequest ↔ CommissionImage | Commission may include reference images | 0..* ↔ 1..1 |
| Customer (optional) ↔ Auth | Register/login for account features | 1..1 |
| Guest commission | Contact fields inline on `commission_requests` | — |
