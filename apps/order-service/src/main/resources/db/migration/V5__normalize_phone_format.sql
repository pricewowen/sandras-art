-- V5: Normalize phone to North American display format (403) 555-1122.
-- Strips non-digits, drops a leading country code 1, then formats 10-digit rows only.

UPDATE shop_orders AS o
SET phone = '(' || substr(d.digits, 1, 3) || ') '
         || substr(d.digits, 4, 3) || '-'
         || substr(d.digits, 7, 4)
FROM (
  SELECT
    id,
    CASE
      -- 11 digits starting with 1 becomes the last 10 (NANP country code).
      WHEN length(regexp_replace(coalesce(phone, ''), '\D', '', 'g')) = 11
           AND left(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 1) = '1'
        THEN substr(regexp_replace(phone, '\D', '', 'g'), 2)
      ELSE regexp_replace(coalesce(phone, ''), '\D', '', 'g')
    END AS digits
  FROM shop_orders
  WHERE phone IS NOT NULL
    AND BTRIM(phone) <> ''
) AS d
WHERE o.id = d.id
  AND length(d.digits) = 10;
