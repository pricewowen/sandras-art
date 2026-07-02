-- V5: Distinguish portfolio showcase pieces from shop inventory

ALTER TABLE artworks
  ADD COLUMN listing_type VARCHAR(20) NOT NULL DEFAULT 'portfolio',
  ADD COLUMN shop_status VARCHAR(20);

UPDATE artworks
SET listing_type = 'portfolio'
WHERE listing_type IS NULL OR listing_type = 'portfolio';
