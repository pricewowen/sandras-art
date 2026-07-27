-- V4: Align shop_orders column sizes with practical limits and catalog titles.
-- Truncate first so ALTER TYPE VARCHAR does not fail on long seed rows.

-- Truncate text before narrowing columns.
UPDATE shop_orders
SET
  first_name = LEFT(first_name, 50),
  last_name = LEFT(last_name, 50),
  artwork_title = LEFT(artwork_title, 150),
  shipping_address = CASE
    WHEN shipping_address IS NULL THEN NULL
    ELSE LEFT(shipping_address, 500)
  END;

-- Apply VARCHAR limits on buyer names and artwork title snapshot.
ALTER TABLE shop_orders
  ALTER COLUMN first_name TYPE VARCHAR(50),
  ALTER COLUMN last_name TYPE VARCHAR(50),
  ALTER COLUMN artwork_title TYPE VARCHAR(150);

-- Cap shipping address at 500 chars (later replaced by address_line1/2).
ALTER TABLE shop_orders
  ALTER COLUMN shipping_address TYPE VARCHAR(500);
