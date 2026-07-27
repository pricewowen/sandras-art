-- Drop unused location columns (profile uses address_line1/2).
ALTER TABLE customer DROP COLUMN IF EXISTS city;
ALTER TABLE customer DROP COLUMN IF EXISTS province;
ALTER TABLE customer DROP COLUMN IF EXISTS postal_code;
ALTER TABLE customer DROP COLUMN IF EXISTS shipping_address;
