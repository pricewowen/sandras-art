# MVP Database Schema (v0.1) — Sandra's Art

**Project:** Sandra's Art  
**Author:** Jasmeen Garcha  
**Version:** 0.1  
**Last updated:** 2026-05-28

Sandra's Art is an online platform where customers browse artwork and request custom commissions. The administrator manages artworks, users, and commission requests. Customers browse the site and submit commissions.

**ERD:** [entity-relationship-diagram.svg](entity-relationship-diagram.svg)

---

## Admin

| Column | Type | Constraints |
|--------|------|-------------|
| `adminId` | SERIAL | PK, NOT NULL |
| `adminUsername` | VARCHAR(100) | NOT NULL, UNIQUE |
| `adminEmail` | VARCHAR(254) | NOT NULL, UNIQUE |
| `adminPasswordHash` | VARCHAR(255) | NOT NULL |
| `adminPhone` | VARCHAR(20) | NOT NULL |

---

## User (Customers)

| Column | Type | Constraints |
|--------|------|-------------|
| `userId` | SERIAL | PK, NOT NULL |
| `userFirstName` | VARCHAR(100) | NOT NULL |
| `userLastName` | VARCHAR(100) | NOT NULL |
| `userEmail` | VARCHAR(254) | NOT NULL, UNIQUE |
| `userPasswordHash` | VARCHAR(255) | NOT NULL |

---

## Artwork

| Column | Type | Constraints |
|--------|------|-------------|
| `artworkId` | SERIAL | PK, NOT NULL |
| `title` | VARCHAR(150) | NOT NULL |
| `description` | TEXT | NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `price` | NUMERIC(10,2) | NOT NULL |
| `category` | VARCHAR(100) | NULL |
| `medium` | VARCHAR(100) | NOT NULL |
| `dateCreated` | TIMESTAMP | DEFAULT now(), NOT NULL |
| `dateUpdated` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## ArtworkImage

| Column | Type | Constraints |
|--------|------|-------------|
| `imageId` | SERIAL | PK, NOT NULL |
| `artworkId` | INTEGER | FK → Artwork, NOT NULL |
| `imageUrl` | VARCHAR(500) | NOT NULL |
| `dateCreated` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## Commission

| Column | Type | Constraints |
|--------|------|-------------|
| `commissionId` | SERIAL | PK, NOT NULL |
| `customerId` | INTEGER | FK → User, NOT NULL |
| `description` | TEXT | NOT NULL |
| `medium` | VARCHAR(100) | NOT NULL |
| `dimensions` | VARCHAR(100) | NULL |
| `budgetRange` | VARCHAR(50) | NULL |
| `timeline` | VARCHAR(100) | NULL |
| `status` | VARCHAR(20) | DEFAULT `'pending'`, NOT NULL |
| `dateCreated` | TIMESTAMP | DEFAULT now(), NOT NULL |
| `dateUpdated` | TIMESTAMP | DEFAULT now(), NOT NULL |

**Sprint 2–3 implementation note:** Public commission submissions store contact fields inline on `commission_request` (no customer login). PROJ-92 extends `status` values to **New, In review, Expired, Accepted** and adds `admin_reply` for the admin review flow.

---

## Commission form field mapping (wireframe + RFP → API)

Used by **PROJ-60** (frontend) and **PROJ-70** (commission-service POST). MVP stores flat fields on the request record (guest submit — no `User` account required).

| Wireframe / RFP field | API / DB field | Required |
|----------------------|----------------|----------|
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

Admin **View Request** (PROJ-91) displays the same fields. **Send Reply** (PROJ-92) emails the address in `email`.

---

## Artwork admin form field mapping (Add Piece wireframe → API)

Used by **PROJ-67/68** (backend), **PROJ-88/89** (admin UI).

| Wireframe field | API / DB field | Notes |
|-----------------|----------------|-------|
| Title | `title` | Required |
| Type of piece | `category` | Wall Art, Tables, etc. |
| Width + Height | `dimensions` | e.g. `36" x 24"` |
| Style | `style` | Optional text; may map to `description` if no dedicated column |
| Status | `status` | e.g. Available — admin list badge (PROJ-87) |
| Material | `medium` | e.g. Maple |
| Image upload | `ArtworkImage.imageUrl` | Blob URL after upload |

---

## CommissionArtwork (junction table)

Allows a commission to reference multiple artworks. Pure many-to-many link — no additional attributes.

| Column | Type | Constraints |
|--------|------|-------------|
| `commissionId` | INTEGER | PK, FK → Commission, NOT NULL |
| `artworkId` | INTEGER | PK, FK → Artwork, NOT NULL |

---

## CommissionImage

Customer-uploaded reference images.

| Column | Type | Constraints |
|--------|------|-------------|
| `commissionImageId` | SERIAL | PK, NOT NULL |
| `commissionId` | INTEGER | FK → Commission, NOT NULL |
| `imageUrl` | VARCHAR(500) | NOT NULL |
| `dateCreated` | TIMESTAMP | DEFAULT now(), NOT NULL |

---

## Relations between tables

| Association | Meaning | Multiplicity |
|-------------|---------|--------------|
| Admin ↔ Artwork | Admin manages artwork | 0..* ↔ 1..1 |
| Artwork ↔ ArtworkImage | Artwork has images | 0..* ↔ 1..1 |
| User ↔ Commission | Customer submits commissions | 0..* ↔ 1..1 |
| Commission ↔ CommissionImage | Commission may include reference images | 0..* ↔ 1..1 |
| Commission ↔ Artwork | Commission can reference multiple artworks | 0..* ↔ 0..* |
