# Commission-Service Database Schema (v0.2)
_For Sandra Armstrong Platform_ — written with the help of AI  
**Last updated:** 2026-08-17

The Commission Service manages custom artwork commission requests submitted by customers (guest form; login optional).  
It stores commission details and reference images.  
This service owns its own database (`commission_db`) and uses Flyway for schema versioning.

**Flyway path:** `apps/commission-service/src/main/resources/db/migration/`.

Source of truth for columns is `Commission.java`. Do not edit applied Flyway files to “fix” this doc.

---

## Tables

---

### commission_requests  
(Main commission form submitted by a customer — **implemented**)

**Key(s)**  
- id [PK] (BIGSERIAL, NOT NULL)

**Attribute(s)**  
- public_code (VARCHAR(16), NOT NULL, UNIQUE) — customer-facing SR… request number  
- first_name (VARCHAR(100), NOT NULL)  
- last_name (VARCHAR(100), NOT NULL)  
- email (VARCHAR(254), NOT NULL)  
- phone (VARCHAR(20), NULL)  
- fulfillment_method (VARCHAR(20), NULL) — `pickup` or `dropoff`  
- address_line1 (VARCHAR(200), NULL) — required when fulfillment is dropoff  
- address_line2 (VARCHAR(200), NULL)  
- fulfillment_notes (VARCHAR(500), NULL)  
- piece_type (VARCHAR(100), NOT NULL)  
- dimensions (VARCHAR(100), NULL) — cached display string  
- shape (VARCHAR(20), NULL) — `rectangle` or `circle`  
- width (VARCHAR(10), NULL)  
- height (VARCHAR(10), NULL)  
- diameter (VARCHAR(10), NULL)  
- dim_unit (VARCHAR(10), NULL) — `in`, `cm`, or `ft`  
- color_preferences (TEXT, NULL)  
- style_preferences (TEXT, NULL)  
- timeline (VARCHAR(100), NOT NULL)  
- budget_range (VARCHAR(50), NULL)  
- description (TEXT, NOT NULL)  
- status (VARCHAR(20), DEFAULT `'New'`, NOT NULL) — `New` | `Awaiting Payment` | `In Progress` | `Closed`  
- admin_reply (TEXT, NULL)  
- offer_amount (DECIMAL(10,2), NULL) — exact CAD offer  
- offer_sent_at (TIMESTAMP, NULL)  
- paid_at (TIMESTAMP, NULL)  
- stripe_checkout_session_id (VARCHAR(255), NULL)  
- date_created (TIMESTAMP, NOT NULL)  
- date_updated (TIMESTAMP, NOT NULL)  
- assigned_admin_email (VARCHAR(254), NULL) — staff claim; null until first offer or decline  
- assigned_admin_first_name (VARCHAR(100), NULL)  
- assigned_admin_last_name (VARCHAR(100), NULL)  
- assigned_at (TIMESTAMP, NULL)  
- upload_token (VARCHAR(64), NULL) — one-time reference upload secret, never on GET  
- access_token (VARCHAR(64), NULL) — guest track/pay secret, never on GET  
- access_token_expires_at (TIMESTAMP, NULL)

City and province columns were removed. Fulfillment address fields replaced them.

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
