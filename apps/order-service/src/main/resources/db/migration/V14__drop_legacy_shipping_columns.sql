-- Drop unused shipping/location columns (fulfillment uses address_line1/2).
ALTER TABLE shop_orders DROP COLUMN IF EXISTS city;
ALTER TABLE shop_orders DROP COLUMN IF EXISTS postal_code;
ALTER TABLE shop_orders DROP COLUMN IF EXISTS shipping_address;
