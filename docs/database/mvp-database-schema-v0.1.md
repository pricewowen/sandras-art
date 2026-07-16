# MVP Database Schema (v0.1) — Sandra's Art

**Project:** Sandra's Art  
**Author:** Jasmeen Garcha  
**Version:** 0.2  
**Last updated:** 2026-06-15

Sandra's Art is an online platform where customers browse artwork and request custom commissions. The administrator manages artworks and commission requests.

**ERD:** [entity-relationship-diagram.svg](entity-relationship-diagram.svg) — physical **database-per-service** view (matches Flyway).

## Per-service databases (physical)

| Database | Service | Tables (implemented) |
|----------|---------|----------------------|
| `artwork_db` | artwork-service | `artworks`, `artwork_images` |
| `commission_db` | commission-service | `commission_requests` |
| `auth_db` | auth-service | `admin` |

**DDL source of truth:** each service's `src/main/resources/db/migration/`. See [database/README.md](../../database/README.md).

| Service | Scripts |
|---------|---------|
| artwork-service | V1–V7 in `apps/artwork-service/src/main/resources/db/migration/` |
| commission-service | [V1](../../apps/commission-service/src/main/resources/db/migration/V1__commission_requests.sql), [V2 status/reply](../../apps/commission-service/src/main/resources/db/migration/V2__commission_status_and_reply.sql) |
| auth-service | [V1 admin](../../apps/auth-service/src/main/resources/db/migration/V1__admin.sql), [V2 seed](../../apps/auth-service/src/main/resources/db/migration/V2__seed_admin.sql) |

> **Legacy tables** below (`users`, `commissions`, `commission_artwork`, `commission_images`) were in the original single-DB design. They are **not** in current Flyway migrations. Guest commissions use `commission_requests` instead.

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
| `admin_username` | `adminUsername` |
| `date_created` | `dateCreated` |
| `date_updated` | `dateUpdated` |
| `artwork_id` | `artworkId` |
| `image_url` | `imageUrl` |
| `customer_id` | `customerId` |
| `budget_range` | `budgetRange` |
| `user_first_name` | `userFirstName` |

---

## `admin`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `admin_username` | VARCHAR(100) | NOT NULL, UNIQUE |
| `admin_email` | VARCHAR(254) | NOT NULL, UNIQUE |
| `admin_password_hash` | VARCHAR(255) | NOT NULL |
| `admin_phone` | VARCHAR(20) | NOT NULL |

---

## `users` (customers)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `user_first_name` | VARCHAR(100) | NOT NULL |
| `user_last_name` | VARCHAR(100) | NOT NULL |
| `user_email` | VARCHAR(254) | NOT NULL, UNIQUE |
| `user_password_hash` | VARCHAR(255) | NOT NULL |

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
| `phone` | VARCHAR(20) | NOT NULL |
| `city` | VARCHAR(100) | NOT NULL |
| `piece_type` | VARCHAR(100) | NOT NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `color_preferences` | TEXT | NULL |
| `style_preferences` | TEXT | NULL |
| `timeline` | VARCHAR(100) | NOT NULL |
| `budget_range` | VARCHAR(50) | NULL |
| `description` | TEXT | NOT NULL |
| `status` | VARCHAR(20) | DEFAULT `'pending'`, NOT NULL |
| `date_created` | TIMESTAMP | NOT NULL |
| `date_updated` | TIMESTAMP | NOT NULL |

---

## `commissions` (legacy — not in current migrations)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `customer_id` | BIGINT | FK → `users(id)`, NOT NULL |
| `description` | TEXT | NOT NULL |
| `medium` | VARCHAR(100) | NOT NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `budget_range` | VARCHAR(50) | NULL |
| `timeline` | VARCHAR(100) | NULL |
| `status` | VARCHAR(20) | DEFAULT `'pending'`, NOT NULL |
| `date_created` | TIMESTAMP | DEFAULT now(), NOT NULL |
| `date_updated` | TIMESTAMP | DEFAULT now(), NOT NULL |

**Sprint 2–3 implementation note:** Public commission submissions store contact fields inline on `commission_request` (no customer login). Status values are **New, In Progress, Accepted, Closed** (Flyway V7) with `admin_reply` for the admin review flow.

---

## `customer_reviews` (Sprint 5 — PROJ-367)

**Service:** artwork-service · **Database:** `artwork_db`

Customer-submitted reviews for the public About page. **Only registered customers** (`CUSTOMER` role) may create a row via `POST /api/v1/reviews`. One review per **commission** or **shop purchase** (not one total per customer).

| Column | Type | Notes |
|--------|------|--------|
| `id` | UUID | PK |
| `customer_id` | UUID | NOT NULL — auth-service user id |
| `review_type` | VARCHAR(20) | NOT NULL — `COMMISSION` or `SHOP` |
| `commission_id` | BIGINT | NULL — FK when reviewing a commission |
| `artwork_id` | BIGINT | NULL — FK when reviewing a shop purchase |
| `rating` | SMALLINT | NOT NULL, CHECK 1–5 |
| `review_text` | TEXT | NOT NULL |
| `status` | VARCHAR(20) | DEFAULT `'pending'` — `pending`, `published`, `rejected` |
| `created_at` | TIMESTAMP | NOT NULL |
| `updated_at` | TIMESTAMP | NOT NULL |

**Constraints:** Exactly one of `commission_id` or `artwork_id` set. UNIQUE (`customer_id`, `commission_id`) and UNIQUE (`customer_id`, `artwork_id`).

**Eligibility:** Customer must own an **Accepted** (or completed) commission linked to their account, or have completed checkout for the shop artwork.

**Public API display:** `GET /api/v1/reviews` returns only `published` rows. `reviewerDisplayName` is **`{firstName} {lastNameInitial}.`** (e.g. `Jordan M.`) — never full last name or email. Includes `reviewType` and optional `subjectLabel`.

**AI (PROJ-371):** **Only AI feature** — reads submitted review text and blocks or holds reviews with **offensive language**, **spam**, **irrelevant/off-topic** content, or **low quality** before they appear on the About page (Business Canvas #20).

**UI (PROJ-369/370):** Submit from commission history or shop detail; About **table** — Reviewer, Rating, Date, Review, Type.

---

## Commission form field mapping (wireframe + RFP → API)

Used by **PROJ-61** (frontend) and **PROJ-71** (commission-service POST). MVP stores flat fields on the request record (guest submit — no `users` row required).

| Wireframe / RFP field | API field *(JSON, camelCase)* | Required |
|----------------------|-------------------------------|----------|
| First name | `firstName` | Yes |
| Last name | `lastName` | Yes |
| Email address | `email` | Yes |
| Phone | `phone` | Yes |
| City / location | `city` | Yes |
| Type of piece | `pieceType` | Yes |
| Dimensions (inches) | `dimensions` | Yes |
| Color preferences | `colorPreferences` | Yes |
| Style preferences | `stylePreferences` | Yes |
| Timeline | `timeline` | Yes |
| Budget range | `budgetRange` | Optional (RFP) |
| Description | `description` | Yes |

When persisted to PostgreSQL, commission-service maps API fields to **`snake_case` columns** (e.g. `first_name`, `budget_range`). Admin **View Request** (PROJ-TBD) displays the same fields. **Send Reply** (PROJ-TBD) emails the address in `email`.

---

## Artwork admin form field mapping (Add Piece wireframe → API)

Used by **PROJ-68, 69** (backend), **PROJ-TBD** (admin UI).

| Wireframe field | API field *(camelCase)* | DB column *(snake_case)* | Notes |
|-----------------|-------------------------|--------------------------|-------|
| Title | `title` | `title` | Required |
| Type of piece | `category` | `category` | Wall Art, Tables, etc. |
| Width + Height | `dimensions` | `dimensions` | e.g. `36" x 24"` |
| Style | `style` | — | Optional; may map to `description` if no dedicated column |
| Status | `status` | — | Artwork availability / listing status (e.g. Available); commission workflow uses `New`, `In Progress`, `Accepted`, `Closed` (Flyway V7) |
| Material | `medium` | `medium` | e.g. Maple |
| Image upload | `imageUrl` | `image_url` on `artwork_images` | Blob URL after upload |

---

## `commission_artwork` (junction table)

Allows a commission to reference multiple artworks. Pure many-to-many link — no additional attributes.

| Column | Type | Constraints |
|--------|------|-------------|
| `commission_id` | BIGINT | PK, FK → `commissions(id)`, NOT NULL |
| `artwork_id` | BIGINT | PK, FK → `artworks(id)`, NOT NULL |

---

## `commission_images`

Customer-uploaded reference images.

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | BIGSERIAL | PK, NOT NULL |
| `commission_id` | BIGINT | FK → `commissions(id)`, NOT NULL |
| `image_url` | VARCHAR(500) | NOT NULL |
| `date_created` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## Relations between tables

| Association | Meaning | Multiplicity |
|-------------|---------|--------------|
| Admin ↔ Artwork | Admin manages artwork | 0..* ↔ 1..1 |
| Artwork ↔ ArtworkImage | Artwork has images | 0..* ↔ 1..1 |
| User ↔ Commission | Customer submits commissions | 0..* ↔ 1..1 |
| Commission ↔ CommissionImage | Commission may include reference images | 0..* ↔ 1..1 |
| Commission ↔ Artwork | Commission can reference multiple artworks | 0..* ↔ 0..* |
