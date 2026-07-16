-- Require shape + dim_unit; circle stores diameter only (clear W/H).
UPDATE artworks
SET
    shape = 'circle',
    dim_unit = COALESCE(NULLIF(btrim(dim_unit), ''), 'in'),
    width = NULL,
    height = NULL
WHERE shape IS NULL
  AND diameter IS NOT NULL
  AND btrim(diameter) <> '';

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

UPDATE artworks
SET
    shape = COALESCE(shape, 'rectangle'),
    dim_unit = COALESCE(NULLIF(btrim(dim_unit), ''), 'in');

UPDATE artworks
SET width = NULL, height = NULL
WHERE lower(shape) = 'circle';

UPDATE artworks
SET diameter = NULL
WHERE lower(shape) = 'rectangle';

ALTER TABLE artworks
    ALTER COLUMN shape SET DEFAULT 'rectangle',
    ALTER COLUMN shape SET NOT NULL,
    ALTER COLUMN dim_unit SET DEFAULT 'in',
    ALTER COLUMN dim_unit SET NOT NULL;
