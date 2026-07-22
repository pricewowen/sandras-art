-- V21: Cap description at 2000; dim parts 40 → 10 (match commission).

UPDATE artworks
SET description = CASE
  WHEN description IS NULL THEN NULL
  ELSE LEFT(description, 2000)
END;

UPDATE artworks
SET
  width = CASE WHEN width IS NULL THEN NULL ELSE LEFT(width, 10) END,
  height = CASE WHEN height IS NULL THEN NULL ELSE LEFT(height, 10) END,
  diameter = CASE WHEN diameter IS NULL THEN NULL ELSE LEFT(diameter, 10) END;

ALTER TABLE artworks
  ALTER COLUMN description TYPE VARCHAR(2000);

ALTER TABLE artworks
  ALTER COLUMN width TYPE VARCHAR(10),
  ALTER COLUMN height TYPE VARCHAR(10),
  ALTER COLUMN diameter TYPE VARCHAR(10);
