-- V6: Align buyer names to 100 chars. Add Canadian postal_code column.

-- Truncate names before widening columns
UPDATE shop_orders
SET
  first_name = LEFT(first_name, 100),
  last_name = LEFT(last_name, 100);

ALTER TABLE shop_orders
  ALTER COLUMN first_name TYPE VARCHAR(100),
  ALTER COLUMN last_name TYPE VARCHAR(100);

-- Canadian postal code (A1A 1A1 format)
ALTER TABLE shop_orders
  ADD COLUMN IF NOT EXISTS postal_code VARCHAR(7);
