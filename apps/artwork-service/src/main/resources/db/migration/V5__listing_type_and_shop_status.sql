-- V5: Distinguish portfolio showcase pieces from shop inventory.
-- listing_type splits catalog into portfolio vs shop. shop_status tracks buy/sold state.

-- New columns: portfolio is default for existing rows
ALTER TABLE artworks
  ADD COLUMN listing_type VARCHAR(20) NOT NULL DEFAULT 'portfolio',
  ADD COLUMN shop_status VARCHAR(20);

-- Backfill any null listing_type to portfolio (defensive after ADD DEFAULT)
UPDATE artworks
SET listing_type = 'portfolio'
WHERE listing_type IS NULL OR listing_type = 'portfolio';
