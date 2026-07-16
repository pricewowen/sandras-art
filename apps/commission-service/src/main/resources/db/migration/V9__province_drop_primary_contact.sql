-- V9: Persist province separately; remove Primary contact lines from description.
-- Primary contact was never a column — only a preamble line stuffed into description.

ALTER TABLE commission_requests
  ADD COLUMN IF NOT EXISTS province VARCHAR(100);

-- Split legacy "City, Province" values written by the form mapper.
UPDATE commission_requests
SET
  province = TRIM(SUBSTRING(city FROM POSITION(', ' IN city) + 2)),
  city = TRIM(LEFT(city, POSITION(', ' IN city) - 1))
WHERE city LIKE '%, %'
  AND (province IS NULL OR BTRIM(province) = '');

-- Drop auto-generated Primary contact preamble lines from description.
UPDATE commission_requests
SET description = TRIM(BOTH E'\n' FROM regexp_replace(
  description,
  '(^|\n)Primary contact:[^\n]*',
  '',
  'g'
))
WHERE description ~ 'Primary contact:';

-- Collapse leftover blank lines at the start after stripping.
UPDATE commission_requests
SET description = TRIM(LEADING E'\n' FROM description)
WHERE description LIKE E'\n%';
