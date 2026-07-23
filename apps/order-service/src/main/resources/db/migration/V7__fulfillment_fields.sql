-- V7: Calgary pickup / drop-off fulfillment fields for shop orders

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_method VARCHAR(20);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS fulfillment_notes VARCHAR(500);
