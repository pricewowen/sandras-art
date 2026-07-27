-- V11: Structured dimensions for artwork pieces.
-- Keep dimensions as display string. Store measurable parts in separate columns.

-- Shape, width/height/diameter, and unit (in, cm, ft)
ALTER TABLE artworks
    ADD COLUMN IF NOT EXISTS shape VARCHAR(20),
    ADD COLUMN IF NOT EXISTS width VARCHAR(40),
    ADD COLUMN IF NOT EXISTS height VARCHAR(40),
    ADD COLUMN IF NOT EXISTS diameter VARCHAR(40),
    ADD COLUMN IF NOT EXISTS dim_unit VARCHAR(10);

-- Backfill rectangles from legacy strings like "24 x 36 in" / "61 x 91 cm".
UPDATE artworks
SET
    shape = 'rectangle',
    dim_unit = CASE
        WHEN dimensions ~* '\bcm\b' OR dimensions ~* 'centimet' THEN 'cm'
        WHEN dimensions ~* '\bft\b' OR dimensions ~* 'feet' OR dimensions ~* 'foot' THEN 'ft'
        ELSE 'in'
    END,
    width = (regexp_match(dimensions, '([\d.]+)'))[1],
    height = (regexp_match(dimensions, '[\d.]+\s*[x×]\s*([\d.]+)'))[1]
WHERE dimensions IS NOT NULL
  AND btrim(dimensions) <> ''
  AND dimensions ~* '[0-9].*[x×]'
  AND (width IS NULL OR height IS NULL);
