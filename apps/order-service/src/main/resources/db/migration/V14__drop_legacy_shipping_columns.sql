-- V14: Drop unused shipping/location columns.
-- Current fulfillment uses address_line1/2 plus fulfillment_method from V7.
ALTER TABLE shop_orders DROP COLUMN IF EXISTS city;
ALTER TABLE shop_orders DROP COLUMN IF EXISTS postal_code;
ALTER TABLE shop_orders DROP COLUMN IF EXISTS shipping_address;
