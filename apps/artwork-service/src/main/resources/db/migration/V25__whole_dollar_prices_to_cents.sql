-- V25: Ensure any remaining whole-dollar listing prices use .99 cents.
-- Idempotent after V24. Only touches amounts with a zero fractional part
-- (example 1000.00 becomes 999.99). Already-.99 rows are left alone.
UPDATE artworks
SET price = price - 0.01
WHERE price >= 0.01
  AND price = trunc(price);
