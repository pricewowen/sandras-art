-- V15: Align limits with FE/API. Names 100, text VARCHAR(2000), province codes.
-- Structured dimensions matching artwork. Description min length CHECK.

-- Truncate text before widening/narrowing columns
UPDATE commission_requests
SET
  first_name = LEFT(first_name, 100),
  last_name = LEFT(last_name, 100),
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

-- Widen name columns to 100 chars
ALTER TABLE commission_requests
  ALTER COLUMN first_name TYPE VARCHAR(100),
  ALTER COLUMN last_name TYPE VARCHAR(100);

-- Cap freeform text fields at 2000 chars
ALTER TABLE commission_requests
  ALTER COLUMN description TYPE VARCHAR(2000),
  ALTER COLUMN color_preferences TYPE VARCHAR(2000),
  ALTER COLUMN style_preferences TYPE VARCHAR(2000),
  ALTER COLUMN admin_reply TYPE VARCHAR(2000);

-- Map full province names to ISO 3166-2:CA two-letter codes
UPDATE commission_requests SET province = 'AB' WHERE province ILIKE 'Alberta' OR province ILIKE 'AB';
UPDATE commission_requests SET province = 'BC' WHERE province ILIKE 'British Columbia' OR province ILIKE 'BC';
UPDATE commission_requests SET province = 'MB' WHERE province ILIKE 'Manitoba' OR province ILIKE 'MB';
UPDATE commission_requests SET province = 'NB' WHERE province ILIKE 'New Brunswick' OR province ILIKE 'NB';
UPDATE commission_requests SET province = 'NL' WHERE province ILIKE 'Newfoundland%' OR province ILIKE 'NL';
UPDATE commission_requests SET province = 'NS' WHERE province ILIKE 'Nova Scotia' OR province ILIKE 'NS';
UPDATE commission_requests SET province = 'NT' WHERE province ILIKE 'Northwest Territories' OR province ILIKE 'NT';
UPDATE commission_requests SET province = 'NU' WHERE province ILIKE 'Nunavut' OR province ILIKE 'NU';
UPDATE commission_requests SET province = 'ON' WHERE province ILIKE 'Ontario' OR province ILIKE 'ON';
UPDATE commission_requests SET province = 'PE' WHERE province ILIKE 'Prince Edward%' OR province ILIKE 'PE';
UPDATE commission_requests SET province = 'QC' WHERE province ILIKE 'Quebec' OR province ILIKE 'Québec' OR province ILIKE 'QC';
UPDATE commission_requests SET province = 'SK' WHERE province ILIKE 'Saskatchewan' OR province ILIKE 'SK';
UPDATE commission_requests SET province = 'YT' WHERE province ILIKE 'Yukon' OR province ILIKE 'YT';

-- Normalize any remaining province values to two uppercase letters
UPDATE commission_requests
SET province = UPPER(LEFT(BTRIM(province), 2))
WHERE province IS NOT NULL AND char_length(BTRIM(province)) >= 2;

-- Narrow province column to VARCHAR(2)
ALTER TABLE commission_requests
  ALTER COLUMN province TYPE VARCHAR(2)
  USING CASE
    WHEN province IS NULL OR BTRIM(province) = '' THEN NULL
    ELSE UPPER(LEFT(BTRIM(province), 2))
  END;

-- Pad short descriptions so CHECK constraint can apply safely
UPDATE commission_requests
SET description = RPAD(description, 20, '.')
WHERE char_length(description) < 20;

-- Require at least 20 characters in description
ALTER TABLE commission_requests
  DROP CONSTRAINT IF EXISTS commission_requests_description_min_len;

ALTER TABLE commission_requests
  ADD CONSTRAINT commission_requests_description_min_len
  CHECK (char_length(description) >= 20);

-- Structured dimension columns aligned with artwork service
ALTER TABLE commission_requests
  ADD COLUMN IF NOT EXISTS shape VARCHAR(20),
  ADD COLUMN IF NOT EXISTS width VARCHAR(10),
  ADD COLUMN IF NOT EXISTS height VARCHAR(10),
  ADD COLUMN IF NOT EXISTS diameter VARCHAR(10),
  ADD COLUMN IF NOT EXISTS dim_unit VARCHAR(10);
