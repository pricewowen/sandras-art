-- V19: Keep denormalized order line titles aligned with artwork rename
-- (Amber Grove -> Stained Horizon in artwork-service V29).

UPDATE shop_orders
SET artwork_title = 'Stained Horizon',
    date_updated = NOW()
WHERE trim(both '"' from trim(artwork_title)) = 'Amber Grove';
