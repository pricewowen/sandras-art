-- V19: color_preferences means materials and colours only (not must-haves vs avoid).
-- Keeps existing values; documents the single intended meaning for admin and customer UI.

COMMENT ON COLUMN commission_requests.color_preferences IS
  'Materials and colours the customer prefers (woods, epoxy, finishes). Single preference field, not must-haves and avoid.';

COMMENT ON COLUMN commission_requests.style_preferences IS
  'Inspiration / style notes (moods, looks, reference pieces).';

-- Normalize any dual Prefer/Avoid phrasing left in seed or demo rows into materials-only text.
UPDATE commission_requests
SET color_preferences = regexp_replace(
      regexp_replace(color_preferences, '(?i)\s*avoid\b[^.]*\.?', '', 'g'),
      '(?i)\s*prefer\b\s*',
      '',
      'g'
    ),
    date_updated = NOW()
WHERE color_preferences IS NOT NULL
  AND color_preferences ~* '(prefer|avoid)';

UPDATE commission_requests
SET color_preferences = NULLIF(btrim(color_preferences), ''),
    date_updated = NOW()
WHERE color_preferences IS NOT NULL
  AND btrim(color_preferences) = '';
