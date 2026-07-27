-- V18: Drop unused location columns on customer profile.
-- Prefill now uses address_line1/2 from V16 for Calgary drop-off.
ALTER TABLE customer DROP COLUMN IF EXISTS city;
ALTER TABLE customer DROP COLUMN IF EXISTS province;
ALTER TABLE customer DROP COLUMN IF EXISTS postal_code;
ALTER TABLE customer DROP COLUMN IF EXISTS shipping_address;
