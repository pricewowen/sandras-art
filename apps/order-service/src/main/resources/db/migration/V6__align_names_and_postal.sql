-- V6: Widen buyer names back to 100 chars. Add Canadian postal_code column.
-- postal_code is later dropped in V14 when fulfillment moves to address lines.

-- Truncate names before altering type (safe if any row exceeded 100).
UPDATE shop_orders
SET
  first_name = LEFT(first_name, 100),
  last_name = LEFT(last_name, 100);

ALTER TABLE shop_orders
  ALTER COLUMN first_name TYPE VARCHAR(100),
  ALTER COLUMN last_name TYPE VARCHAR(100);

-- Canadian postal code (A1A 1A1). Short-lived column before V14 cleanup.
ALTER TABLE shop_orders
  ADD COLUMN IF NOT EXISTS postal_code VARCHAR(7);
