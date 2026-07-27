-- Drop every artwork price by one cent so listings show .99-style amounts.
-- For example 1000.00 becomes 999.99. Skip rows that would go negative.
UPDATE artworks
SET price = price - 0.01
WHERE price >= 0.01;
