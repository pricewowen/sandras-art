-- V8: Normalize admin_phone to North American display format (403) 555-1122.
-- Same digit-strip logic as order and commission phone hygiene migrations.
UPDATE admin AS a
SET admin_phone = '(' || substr(d.digits, 1, 3) || ') '
               || substr(d.digits, 4, 3) || '-'
               || substr(d.digits, 7, 4)
FROM (
  SELECT
    id,
    CASE
      WHEN length(regexp_replace(coalesce(admin_phone, ''), '\D', '', 'g')) = 11
           AND left(regexp_replace(coalesce(admin_phone, ''), '\D', '', 'g'), 1) = '1'
        THEN substr(regexp_replace(admin_phone, '\D', '', 'g'), 2)
      ELSE regexp_replace(coalesce(admin_phone, ''), '\D', '', 'g')
    END AS digits
  FROM admin
  WHERE admin_phone IS NOT NULL
    AND BTRIM(admin_phone) <> ''
) AS d
WHERE a.id = d.id
  AND length(d.digits) = 10;
