-- V34: Enforce materials/styles name charset (aligned with PersonNames / FE taxonomy.ts).
-- Purge invalid lookup rows (and their joins) before adding CHECK constraints.
-- Pattern: 2–100 chars; letters with optional space / hyphen / apostrophe separators.

-- Drop joins to invalid materials, then delete those materials.
DELETE FROM artwork_materials am
USING materials m
WHERE am.material_id = m.id
  AND (
    char_length(m.name) < 2
    OR char_length(m.name) > 100
    OR m.name !~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
  );

DELETE FROM materials m
WHERE char_length(m.name) < 2
   OR char_length(m.name) > 100
   OR m.name !~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$';

-- Drop joins to invalid styles, then delete those styles.
DELETE FROM artwork_styles ast
USING styles s
WHERE ast.style_id = s.id
  AND (
    char_length(s.name) < 2
    OR char_length(s.name) > 100
    OR s.name !~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
  );

DELETE FROM styles s
WHERE char_length(s.name) < 2
   OR char_length(s.name) > 100
   OR s.name !~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$';

-- Artworks left with zero materials after purge get Unspecified (valid charset).
INSERT INTO materials (name)
SELECT 'Unspecified'
WHERE NOT EXISTS (SELECT 1 FROM materials m WHERE lower(m.name) = 'unspecified');

INSERT INTO artwork_materials (artwork_id, material_id)
SELECT a.id, m.id
FROM artworks a
CROSS JOIN materials m
WHERE a.deleted_at IS NULL
  AND lower(m.name) = 'unspecified'
  AND NOT EXISTS (
      SELECT 1 FROM artwork_materials am WHERE am.artwork_id = a.id
  )
ON CONFLICT DO NOTHING;

ALTER TABLE materials
    DROP CONSTRAINT IF EXISTS chk_materials_name_format;
ALTER TABLE materials
    ADD CONSTRAINT chk_materials_name_format
    CHECK (
        char_length(name) BETWEEN 2 AND 100
        AND name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE styles
    DROP CONSTRAINT IF EXISTS chk_styles_name_format;
ALTER TABLE styles
    ADD CONSTRAINT chk_styles_name_format
    CHECK (
        char_length(name) BETWEEN 2 AND 100
        AND name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );
