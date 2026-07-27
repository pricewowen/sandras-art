-- V13: Calgary-native order statuses (pickup / drop-off wording).
-- Drop the old check first so remapped values (Preparing, Ready, Completed) are allowed.
ALTER TABLE shop_orders DROP CONSTRAINT IF EXISTS shop_orders_status_check;

-- Map legacy and intermediate labels onto the current admin lifecycle.
UPDATE shop_orders SET status = 'Pending' WHERE LOWER(TRIM(status)) IN ('new', 'pending');
UPDATE shop_orders SET status = 'Preparing' WHERE LOWER(TRIM(status)) = 'processing';
UPDATE shop_orders SET status = 'Ready' WHERE LOWER(TRIM(status)) = 'shipped';
UPDATE shop_orders SET status = 'Completed' WHERE LOWER(TRIM(status)) IN ('delivered', 'completed');
UPDATE shop_orders SET status = 'Cancelled' WHERE LOWER(TRIM(status)) IN ('cancelled', 'canceled');

ALTER TABLE shop_orders
    ADD CONSTRAINT shop_orders_status_check
        CHECK (status IN ('Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'));
