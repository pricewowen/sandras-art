-- V12: Require shape and dim_unit on all artworks.
-- Circle stores diameter only. Rectangle stores width and height only.

-- Infer circle from diameter when shape was never set
UPDATE artworks
SET
    shape = 'circle',
    dim_unit = COALESCE(NULLIF(btrim(dim_unit), ''), 'in'),
    width = NULL,
    height = NULL
WHERE shape IS NULL
  AND diameter IS NOT NULL
  AND btrim(diameter) <> '';

-- Infer rectangle from width, height, or legacy dimensions text
UPDATE artworks
SET
    shape = 'rectangle',
    dim_unit = COALESCE(NULLIF(btrim(dim_unit), ''), 'in'),
    diameter = NULL
WHERE shape IS NULL
  AND (
      (width IS NOT NULL AND btrim(width) <> '')
      OR (height IS NOT NULL AND btrim(height) <> '')
      OR (dimensions IS NOT NULL AND btrim(dimensions) <> '')
  );

-- Default any remaining null shape or dim_unit
UPDATE artworks
SET
    shape = COALESCE(shape, 'rectangle'),
    dim_unit = COALESCE(NULLIF(btrim(dim_unit), ''), 'in');

-- Circle rows must not carry width or height
UPDATE artworks
SET width = NULL, height = NULL
WHERE lower(shape) = 'circle';

-- Rectangle rows must not carry diameter
UPDATE artworks
SET diameter = NULL
WHERE lower(shape) = 'rectangle';

-- Enforce NOT NULL with sensible defaults
ALTER TABLE artworks
    ALTER COLUMN shape SET DEFAULT 'rectangle',
    ALTER COLUMN shape SET NOT NULL,
    ALTER COLUMN dim_unit SET DEFAULT 'in',
    ALTER COLUMN dim_unit SET NOT NULL;
