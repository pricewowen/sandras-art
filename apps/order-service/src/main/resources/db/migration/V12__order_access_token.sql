-- V12: Guest email-link access for order status without a JWT account.
-- Token is high-entropy. App serves GET /orders/guest/{token} with a 90-day expiry.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS access_token VARCHAR(64);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS access_token_expires_at TIMESTAMP;

-- Unique only when present so multiple NULL tokens stay allowed.
CREATE UNIQUE INDEX IF NOT EXISTS idx_order_access_token
    ON shop_orders (access_token)
    WHERE access_token IS NOT NULL;

-- Backfill existing rows so seeds get guest links after restart.
-- 90 days matches OrderService.ACCESS_TOKEN_DAYS on mint.
UPDATE shop_orders
SET
    access_token = REPLACE(gen_random_uuid()::text, '-', ''),
    access_token_expires_at = COALESCE(date_created, NOW()) + INTERVAL '90 days'
WHERE access_token IS NULL;
