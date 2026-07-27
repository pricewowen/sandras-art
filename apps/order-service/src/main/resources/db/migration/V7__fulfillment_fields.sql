-- V7: Calgary pickup and drop-off fulfillment fields for shop orders.
-- App stores method as lowercase pickup or dropoff. Dropoff needs address_line1.

-- How the order is fulfilled (pickup or dropoff in current app code).
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_method VARCHAR(20);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

-- Freeform notes for delivery or pickup instructions.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_notes VARCHAR(500);
