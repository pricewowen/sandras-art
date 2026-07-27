-- V3: Industry-style order status labels (pre-Calgary wording).
-- New becomes Pending. Completed becomes Delivered.
-- V13 later remaps Processing/Shipped/Delivered to Preparing/Ready/Completed.

ALTER TABLE shop_orders DROP CONSTRAINT IF EXISTS shop_orders_status_check;

-- New becomes Pending (open inbox work).
UPDATE shop_orders
SET status = 'Pending'
WHERE status = 'New';

-- Completed becomes Delivered (shipping-era wording before Calgary remaps).
UPDATE shop_orders
SET status = 'Delivered'
WHERE status = 'Completed';

-- Replace CHECK with the intermediate allowed set.
ALTER TABLE shop_orders
    ALTER COLUMN status SET DEFAULT 'Pending',
    ADD CONSTRAINT shop_orders_status_check
        CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));
