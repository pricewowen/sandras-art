-- V10: Tighten status to VARCHAR(20); allow longer Azure image URLs.

ALTER TABLE artworks
  ALTER COLUMN status TYPE VARCHAR(20);

UPDATE artworks
SET status = LEFT(status, 20)
WHERE char_length(status) > 20;

ALTER TABLE artwork_images
  ALTER COLUMN image_url TYPE VARCHAR(1024);
