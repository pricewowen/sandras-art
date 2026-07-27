-- V22: Mark shop pieces purchased by demo customer ava.reed@example.com as sold.
-- Matches order-service V8 seed (Maple Current, Birch Horizon, Aspen Hearth).
-- Only shop_status is updated. Checkout webhook uses the same field after Stripe pay.
UPDATE artworks
SET shop_status = 'sold',
    date_updated = NOW()
WHERE id IN (6, 8, 11)
  AND listing_type = 'shop';
