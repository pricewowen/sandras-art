# Artwork Service Admin Database Usage

## Overview

The artwork-service database supports the administration of Sandra Armstrongwork portfolio and shop inventory.

Administrators can:

- Create new artwork
- Update existing artwork information
- Delete artwork
- Upload and replace artwork images

The admin workflow uses the `artworks` and `artwork_images` tables in the `artwork_db` database.

---

## Artwork Database

**Database**

`artwork_db`

**Main Tables**

- `artworks`
- `artwork_images`

---

## Artworks Table

The `artworks` table stores the information displayed in both the portfolio and shop.

| Column | Type | Admin Usage |
|---------|------|-------------|
| id | BIGSERIAL | Unique artwork identifier |
| title | VARCHAR(150) | Artwork title |
| description | TEXT | Artwork description |
| dimensions | VARCHAR(100) | Artwork dimensions |
| price | NUMERIC(10,2) | Artwork price |
| category | VARCHAR(100) | Artwork category |
| medium | VARCHAR(100) | Materials used |
| style | VARCHAR(100) | Artwork style |
| status | VARCHAR(50) | Artwork availability |
| listing_type | VARCHAR(20) | Portfolio or shop listing |
| shop_status | VARCHAR(20) | Shop inventory status |
| date_created | TIMESTAMP | Date artwork was created |
| date_updated | TIMESTAMP | Date artwork was last updated |

---

## Artwork Images Table

The `artwork_images` table stores image paths associated with each artwork.

| Column | Type | Admin Usage |
|---------|------|-------------|
| id | BIGSERIAL | Unique image identifier |
| artwork_id | BIGINT | References an artwork |
| image_url | VARCHAR(500) | Image location or Azure Blob URL |
| date_created | TIMESTAMP | Date image was added |

Each artwork may have multiple associated images.

The relationship is:

```
artworks (1)
      |
      | artwork_id
      |
artwork_images (many)
```

The foreign key uses **ON DELETE CASCADE**, so deleting an artwork automatically removes its related image records.

---

## Artwork Admin CRUD Flow

### Create Artwork

Endpoint:

```
POST /artworks
```

The create operation:

1. Inserts a new record into the `artworks` table.
2. Uploads artwork images using the configured `BlobStorageService`.
3. Saves image URLs in the `artwork_images` table.

When Azure Blob Storage is disabled during development, the `NoOpBlobStorageService` **refuses the upload** and throws `IllegalStateException` instead of inventing a placeholder URL — see the "Artwork Image Storage" section below.

---

### Update Artwork

Endpoint:

```
PUT /artworks/{id}
```

The update operation:

- Updates artwork information.
- Updates the `date_updated` timestamp.
- If new images are uploaded:
    - Existing image records are removed.
    - New images are uploaded.
    - New image records are inserted into `artwork_images`.

---

### Delete Artwork

Endpoint:

```
DELETE /artworks/{id}
```

The delete operation:

1. Deletes associated artwork images.
2. Removes image records from `artwork_images`.
3. Deletes the artwork from the `artworks` table.

Because the database uses **ON DELETE CASCADE**, related image records are automatically removed if the artwork is deleted.

---

## Artwork-Related Migrations

| Migration | Purpose |
|-----------|---------|
| V1 | Creates the `artworks` and `artwork_images` tables |
| V2 | Seeds initial artwork data and images |
| V3 | Adds the `style` and `status` columns |
| V4 | Updates seed image paths |
| V5 | Adds `listing_type` and `shop_status` |
| V6 | Seeds shop inventory |
| V7 | Expands portfolio artwork and updates image paths |
| V8 | Adds admin CRUD test fixtures |

---

## Artwork Seed Data

Several migrations provide sample artwork for development and demonstrations.

Portfolio and shop examples are added in:

- V2
- V6
- V7

Admin testing fixtures (`ADMIN TEST 1`–`3`) were added in **V18** and removed in **V19**. Create new sample pieces through the admin UI when you need CRUD test data.

---

## Artwork Image Storage

Artwork images are managed through the `BlobStorageService` interface.

In development:

- `NoOpBlobStorageService` runs when Azure Blob Storage is disabled or missing credentials. It does **not** return placeholder URLs — it throws `IllegalStateException` on upload so a broken image link can never be silently saved. To upload real images locally, configure Azure Blob Storage credentials (see the artwork-service `.env` / `application.properties`).

In production:

- Images are uploaded to Azure Blob Storage.
- The returned URL is stored in the `artwork_images.image_url` column.