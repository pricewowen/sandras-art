-- V3: Industry-standard order status labels.
-- New becomes Pending. Completed becomes Delivered.

ALTER TABLE shop_orders DROP CONSTRAINT IF EXISTS shop_orders_status_check;

-- Rename New to Pending
UPDATE shop_orders
SET status = 'Pending'
WHERE status = 'New';

-- Rename Completed to Delivered
UPDATE shop_orders
SET status = 'Delivered'
WHERE status = 'Completed';

-- Replace CHECK constraint with new allowed values
ALTER TABLE shop_orders
    ALTER COLUMN status SET DEFAULT 'Pending',
    ADD CONSTRAINT shop_orders_status_check
        CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));
