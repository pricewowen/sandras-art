-- V21: Cap description at 2000 chars. Dim parts 40 to 10 (match commission service).

-- Truncate long descriptions before column type change
UPDATE artworks
SET description = CASE
  WHEN description IS NULL THEN NULL
  ELSE LEFT(description, 2000)
END;

-- Truncate width, height, and diameter strings to 10 chars
UPDATE artworks
SET
  width = CASE WHEN width IS NULL THEN NULL ELSE LEFT(width, 10) END,
  height = CASE WHEN height IS NULL THEN NULL ELSE LEFT(height, 10) END,
  diameter = CASE WHEN diameter IS NULL THEN NULL ELSE LEFT(diameter, 10) END;

-- Apply VARCHAR limits at schema level
ALTER TABLE artworks
  ALTER COLUMN description TYPE VARCHAR(2000);

ALTER TABLE artworks
  ALTER COLUMN width TYPE VARCHAR(10),
  ALTER COLUMN height TYPE VARCHAR(10),
  ALTER COLUMN diameter TYPE VARCHAR(10);
