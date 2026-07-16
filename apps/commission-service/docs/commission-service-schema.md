# Commission-Service Database Schema (v0.1)
_For Sandra’s Art Platform_ — written with the help of AI

The Commission Service manages all custom artwork commission requests submitted by customers.  
It stores commission details, reference images, testimonials, and links to artworks.  
This service owns its own database (`commission_db`) and uses Flyway for schema versioning.

---

## Tables

---

### commission_requests  
(Main commission form submitted by a customer)

**Key(s)**  
- id [PK] (BIGSERIAL, NOT NULL)

**Attribute(s)**  
- first_name (VARCHAR(100), NOT NULL)  
- last_name (VARCHAR(100), NOT NULL)  
- email (VARCHAR(254), NOT NULL)  
- phone (VARCHAR(20), NOT NULL)  
- city (VARCHAR(100), NOT NULL)  
- province (VARCHAR(100), NULL)  
- piece_type (VARCHAR(100), NOT NULL)  
- dimensions (VARCHAR(100), NULL)  
- color_preferences (TEXT, NULL)  
- style_preferences (TEXT, NULL)  
- timeline (VARCHAR(100), NOT NULL)  
- budget_range (VARCHAR(50), NULL)  
- description (TEXT, NOT NULL)  
- status (VARCHAR(20), DEFAULT 'pending', NOT NULL)  
- date_created (TIMESTAMP, DEFAULT now(), NOT NULL)  
- date_updated (TIMESTAMP, DEFAULT now(), NOT NULL)

---

### commission_image  
(Customer‑uploaded reference images)

**Key(s)**  
- commission_image_id [PK] (SERIAL, NOT NULL)

**Foreign Key(s)**  
- commission_id [FK] (INTEGER, NOT NULL → commission_requests.id)

**Attribute(s)**  
- image_url (TEXT, NOT NULL)  
- date_created (TIMESTAMP, DEFAULT now(), NOT NULL)

---

### commission_artwork  
(Junction table linking commissions to artworks)

**Key(s)**  
- commission_artwork_id [PK] (SERIAL, NOT NULL)

**Foreign Key(s)**  
- commission_id [FK] (INTEGER, NOT NULL → commission_requests.id)  
- artwork_id [FK] (INTEGER, NOT NULL) (soft FK to artwork-service)

**Attribute(s)**  
- (none — pure many‑to‑many link)

---

### testimonial  
(Customer review for either a commission OR an artwork)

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
