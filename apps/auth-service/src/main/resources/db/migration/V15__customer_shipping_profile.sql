-- V15: Optional customer contact and shipping profile.
-- All columns nullable so signup flow stays unchanged.

ALTER TABLE customer
    ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
    ADD COLUMN IF NOT EXISTS city VARCHAR(100),
    ADD COLUMN IF NOT EXISTS province VARCHAR(2),
    ADD COLUMN IF NOT EXISTS shipping_address VARCHAR(500),
    ADD COLUMN IF NOT EXISTS postal_code VARCHAR(7);
