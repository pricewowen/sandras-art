-- Guest email-link access for order status without an account.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS access_token VARCHAR(64);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS access_token_expires_at TIMESTAMP;

CREATE UNIQUE INDEX IF NOT EXISTS idx_order_access_token
    ON shop_orders (access_token)
    WHERE access_token IS NOT NULL;

-- Backfill existing paid orders so seeds get guest links after restart.
UPDATE shop_orders
SET
    access_token = REPLACE(gen_random_uuid()::text, '-', ''),
    access_token_expires_at = COALESCE(date_created, NOW()) + INTERVAL '90 days'
WHERE access_token IS NULL;
