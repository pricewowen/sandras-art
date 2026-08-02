-- V29: Rename shop listing Amber Grove to Stained Horizon.
-- Titles are stored quoted ("Name") after V17. Match both forms for safety.

UPDATE artworks
SET title = '"Stained Horizon"',
    date_updated = NOW()
WHERE listing_type = 'shop'
  AND deleted_at IS NULL
  AND trim(both '"' from trim(title)) = 'Amber Grove';
