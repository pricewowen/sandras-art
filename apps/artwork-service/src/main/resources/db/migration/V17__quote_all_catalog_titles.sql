-- V17: Quote all active catalog titles as "Name" (shop listings and portfolio works).
-- Idempotent: strips existing outer quotes first then wraps once.

UPDATE artworks
SET title = '"' || trim(both '"' from trim(title)) || '"'
WHERE listing_type IN ('shop', 'portfolio')
  AND deleted_at IS NULL
  AND coalesce(trim(title), '') <> '';
