-- V8: Align column sizes to practical limits; drop unused V3 detail columns.
-- Names 50 (was 100), freeform text stays TEXT; size/schedule orphans unused by API.

UPDATE commission_requests
SET
  first_name = LEFT(first_name, 50),
  last_name = LEFT(last_name, 50),
  description = LEFT(description, 2000),
  color_preferences = CASE
    WHEN color_preferences IS NULL THEN NULL
    ELSE LEFT(color_preferences, 2000)
  END,
  style_preferences = CASE
    WHEN style_preferences IS NULL THEN NULL
    ELSE LEFT(style_preferences, 2000)
  END,
  admin_reply = CASE
    WHEN admin_reply IS NULL THEN NULL
    ELSE LEFT(admin_reply, 2000)
  END;

ALTER TABLE commission_requests
  ALTER COLUMN first_name TYPE VARCHAR(50),
  ALTER COLUMN last_name TYPE VARCHAR(50);

ALTER TABLE commission_requests
  DROP COLUMN IF EXISTS height,
  DROP COLUMN IF EXISTS width,
  DROP COLUMN IF EXISTS length,
  DROP COLUMN IF EXISTS start_date,
  DROP COLUMN IF EXISTS end_date,
  DROP COLUMN IF EXISTS additional_notes;
