-- V16: Drop whole-dollar order totals by one cent (e.g. 2510.00 → 2509.99).
-- Idempotent: only updates totals whose fractional part is exactly .00.
UPDATE shop_orders
SET total_amount = total_amount - 0.01
WHERE total_amount >= 0.01
  AND total_amount = trunc(total_amount);
