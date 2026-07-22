-- V20: Fix dim_unit for glued unit strings (e.g. "8ft x 4ft") that V11 missed.
-- PostgreSQL \b is backspace, not a word boundary, so V11 never matched "8ft".

UPDATE artworks
SET dim_unit = 'ft'
WHERE dimensions IS NOT NULL
  AND dimensions ~* '(ft|feet|foot)'
  AND (dim_unit IS NULL OR dim_unit = 'in');

UPDATE artworks
SET dim_unit = 'cm'
WHERE dimensions IS NOT NULL
  AND dimensions ~* '(cm|centimet)'
  AND (dim_unit IS NULL OR dim_unit = 'in');
