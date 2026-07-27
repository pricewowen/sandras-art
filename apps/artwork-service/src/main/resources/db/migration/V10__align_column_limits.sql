-- V10: Tighten status to VARCHAR(20). Allow longer Azure image URLs.

-- Shrink status column to match API enum length
ALTER TABLE artworks
  ALTER COLUMN status TYPE VARCHAR(20);

-- Truncate any legacy status values longer than 20 chars before type change applies
UPDATE artworks
SET status = LEFT(status, 20)
WHERE char_length(status) > 20;

-- Azure blob URLs can exceed 500 chars
ALTER TABLE artwork_images
  ALTER COLUMN image_url TYPE VARCHAR(1024);
