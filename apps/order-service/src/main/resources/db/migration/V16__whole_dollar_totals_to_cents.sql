-- V16: Drop whole-dollar order totals by one cent (example 2510.00 becomes 2509.99).
-- Idempotent. Only updates totals whose fractional part is exactly .00.
-- Matches the studio pricing style used on catalog pieces.
UPDATE shop_orders
SET total_amount = total_amount - 0.01
WHERE total_amount >= 0.01
  AND total_amount = trunc(total_amount);
