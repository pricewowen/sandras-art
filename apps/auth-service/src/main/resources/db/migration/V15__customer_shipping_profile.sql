-- V15: Optional customer contact and shipping profile used by checkout prefill.
-- All columns nullable so the signup flow stays unchanged.
-- Later V16 adds address_line1/2. V18 drops city, province, postal_code, and shipping_address.

ALTER TABLE customer
    ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
    ADD COLUMN IF NOT EXISTS city VARCHAR(100),
    ADD COLUMN IF NOT EXISTS province VARCHAR(2),
    ADD COLUMN IF NOT EXISTS shipping_address VARCHAR(500),
    ADD COLUMN IF NOT EXISTS postal_code VARCHAR(7);
