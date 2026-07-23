# Commission-Service Database Schema (v0.1)
_For Sandra Armstrong Platform_ — written with the help of AI  
**Last updated:** 2026-07-23

The Commission Service manages custom artwork commission requests submitted by customers (guest form; login optional).  
It stores commission details and reference images.  
This service owns its own database (`commission_db`) and uses Flyway for schema versioning.

**Flyway path:** `apps/commission-service/src/main/resources/db/migration/`.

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
- status (VARCHAR(20), DEFAULT `'New'`, NOT NULL) — **`New` | `Awaiting Payment` | `In Progress` | `Closed`** (Flyway V21; legacy `Accepted` → `In Progress`)  
- admin_reply (TEXT, NULL)  
- offer_amount (DECIMAL(10,2), NULL) — exact CAD offer (V21)  
- offer_sent_at (TIMESTAMP, NULL)  
- paid_at (TIMESTAMP, NULL)  
- stripe_checkout_session_id (VARCHAR(255), NULL)  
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
