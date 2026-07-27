-- V11: Track payment time explicitly on shop orders.
-- Live creates happen after Stripe webhook. Seeds backfill from date_created.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP;

-- Existing rows were created after payment, so date_created is a safe paid_at.
UPDATE shop_orders
SET paid_at = date_created
WHERE paid_at IS NULL;
