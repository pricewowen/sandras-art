-- V23: Round table seed pieces use circle shape plus diameter (not width x height).
-- Titles may be quoted ("Name") from V17. Match on the unquoted name.
-- Display uses chr(216) for the diameter symbol so encoding stays portable.

UPDATE artworks AS a
SET
  shape = 'circle',
  diameter = v.diameter,
  width = NULL,
  height = NULL,
  dim_unit = 'in',
  dimensions = chr(216) || ' ' || v.diameter || ' in',
  date_updated = NOW()
FROM (
  VALUES
    ('Atlas Dining Table', '84'),
    ('Mesa', '48'),
    ('Orbit Side Table', '24'),
    ('Hearth Bench', '48'),
    ('Riverside Console', '48'),
    ('Granite Fork Table', '60'),
    ('Hearthside Side Table', '22')
) AS v(name, diameter)
WHERE lower(trim(both '"' from trim(a.title))) = lower(v.name)
  AND a.deleted_at IS NULL;
