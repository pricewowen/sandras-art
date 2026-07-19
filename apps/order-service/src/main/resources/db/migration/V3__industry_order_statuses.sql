-- V3: Industry-standard order status labels
-- New → Pending, Completed → Delivered

ALTER TABLE shop_orders DROP CONSTRAINT IF EXISTS shop_orders_status_check;

UPDATE shop_orders
SET status = 'Pending'
WHERE status = 'New';

UPDATE shop_orders
SET status = 'Delivered'
WHERE status = 'Completed';

ALTER TABLE shop_orders
    ALTER COLUMN status SET DEFAULT 'Pending',
    ADD CONSTRAINT shop_orders_status_check
        CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));
