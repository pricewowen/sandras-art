# Commission-Service Database Schema (v0.1)
_For Sandra Armstrong Platform_ — written with the help of AI  
**Last updated:** 2026-07-20 (aligned with Flyway V1–V13)

The Commission Service manages custom artwork commission requests submitted by customers (guest form; login optional).  
It stores commission details and reference images.  
This service owns its own database (`commission_db`) and uses Flyway for schema versioning.

**Flyway path:** `apps/commission-service/src/main/resources/db/migration/` (V1–V13 as of 2026-07-20).

---

## Tables

---

### commission_requests  
(Main commission form submitted by a customer — **implemented**)

**Key(s)**  
- id [PK] (BIGSERIAL, NOT NULL)

**Attribute(s)**  
- first_name (VARCHAR(100), NOT NULL)  
- last_name (VARCHAR(100), NOT NULL)  
- email (VARCHAR(254), NOT NULL)  
- phone (VARCHAR(20), NULL — **optional**; Flyway V6)  
- city (VARCHAR(100), NOT NULL)  
- province (VARCHAR(100), NOT NULL on API — required in DTO; column from V9)  
- piece_type (VARCHAR(100), NOT NULL)  
- dimensions (VARCHAR(100), NULL)  
- color_preferences (TEXT, NULL)  
- style_preferences (TEXT, NULL)  
- timeline (VARCHAR(100), NOT NULL)  
- budget_range (VARCHAR(50), NULL)  
- description (TEXT, NOT NULL)  
- status (VARCHAR(20), DEFAULT `'New'`, NOT NULL) — **`New` | `In Progress` | `Accepted` | `Closed`** (Flyway V7; not “pending” / “In review”)  
- admin_reply (TEXT, NULL)  
- date_created (TIMESTAMP, NOT NULL)  
- date_updated (TIMESTAMP, NOT NULL)

---

### commission_images  
(Customer-uploaded reference images — **implemented**, Flyway V12)

**Key(s)**  
- id [PK] (BIGSERIAL, NOT NULL)

**Foreign Key(s)**  
- commission_id [FK] (BIGINT, NOT NULL → commission_requests.id ON DELETE CASCADE)

**Attribute(s)**  
- image_url (VARCHAR(1024), NOT NULL)  
- original_filename (VARCHAR(255), NULL)  
- sort_order (INTEGER, NOT NULL, DEFAULT 0)  
- date_created (TIMESTAMP, DEFAULT now(), NOT NULL)

---

### commission_artwork  
(**Aspirational — not in Flyway**)

Junction table linking commissions to artworks. Soft FK to artwork-service. Do not treat as implemented.

**Key(s)**  
- commission_artwork_id [PK] (SERIAL, NOT NULL)

**Foreign Key(s)**  
- commission_id [FK] (INTEGER, NOT NULL → commission_requests.id)  
- artwork_id [FK] (INTEGER, NOT NULL) (soft FK to artwork-service)

**Attribute(s)**  
- (none — pure many‑to‑many link)

---

### testimonial  
(**Aspirational — not in Flyway; customer reviews CANCELLED for MVP**)

Do not implement for MVP. Public `customer_reviews` / testimonials are cancelled.

**Key(s)**  
- testimonial_id [PK] (SERIAL, NOT NULL)

**Foreign Key(s)**  
- commission_id [FK] (INTEGER, NULL → commission_requests.id)  
- artwork_id [FK] (INTEGER, NULL)  
- user_id [FK] (INTEGER, NOT NULL)

**Attribute(s)**  
- testimonial_type (ENUM testimonial_type, NOT NULL)  
- rating (INTEGER NOT NULL CHECK rating BETWEEN 1 AND 5)  
- comment (TEXT NOT NULL)  
- date_created (TIMESTAMP, DEFAULT now(), NOT NULL)  
- date_updated (TIMESTAMP, DEFAULT now(), NOT NULL)

**Check Constraint**  
A testimonial must belong to either a commission or an artwork:

```sql
(testimonial_type = 'COMMISSION' AND commission_id IS NOT NULL AND artwork_id IS NULL)
OR
(testimonial_type = 'ARTWORK' AND artwork_id IS NOT NULL AND commission_id IS NULL)
```
