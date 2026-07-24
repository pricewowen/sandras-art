-- Orders are created after Stripe payment (or seed). Track payment time explicitly.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP;

-- Existing rows were created after payment.
UPDATE shop_orders
SET paid_at = date_created
WHERE paid_at IS NULL;
