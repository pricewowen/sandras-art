-- V7: Calgary pickup and drop-off fulfillment fields for shop orders.

-- How the order is fulfilled: pickup, drop-off, shipping, etc.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_method VARCHAR(20);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

-- Freeform notes for delivery or pickup instructions
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_notes VARCHAR(500);
