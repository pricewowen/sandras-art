-- V17: Phone and fulfillment hygiene, staff claims on advanced orders, account-linked seeds.
-- Matches auth-service V23 staff snapshots (Sandra, Jordan, Maya, Noah, Elise).
-- Does not edit older migrations. Safe to re-run inserts via public_code NOT EXISTS.

-- Phones become frontend mask (XXX) XXX-XXXX. Fixes Ava 403-555-0148 and leftovers.
UPDATE shop_orders AS o
SET phone = '(' || substr(d.digits, 1, 3) || ') '
         || substr(d.digits, 4, 3) || '-'
         || substr(d.digits, 7, 4),
    date_updated = COALESCE(date_updated, NOW())
FROM (
  SELECT
    id,
    CASE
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
  AND length(d.digits) = 10
  -- Skip rows already in the display mask.
  AND o.phone !~ '^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$';

-- Fulfillment: dropoff when address present, else pickup (matches current checkout).
UPDATE shop_orders
SET fulfillment_method = 'dropoff',
    date_updated = COALESCE(date_updated, NOW())
WHERE (fulfillment_method IS NULL OR BTRIM(fulfillment_method) = '')
  AND address_line1 IS NOT NULL
  AND BTRIM(address_line1) <> '';

UPDATE shop_orders
SET fulfillment_method = 'pickup',
    date_updated = COALESCE(date_updated, NOW())
WHERE (fulfillment_method IS NULL OR BTRIM(fulfillment_method) = '');

-- Claim non-Pending orders with real staff snapshots (first status update claims in app).
-- id % 5 spreads claims across the five seeded admins.
UPDATE shop_orders AS o
SET assigned_admin_email = s.email,
    assigned_admin_first_name = s.first_name,
    assigned_admin_last_name = s.last_name,
    assigned_at = COALESCE(o.assigned_at, o.date_updated, o.date_created, NOW()),
    date_updated = COALESCE(o.date_updated, NOW())
FROM (
  SELECT *
  FROM (VALUES
    (0, 'admin@sandrasart.ca', 'Sandra', 'Armstrong'),
    (1, 'dev@sandrasart.ca', 'Jordan', 'Hale'),
    (2, 'maya.chen@sandrasart.ca', 'Maya', 'Chen'),
    (3, 'noah.patel@sandrasart.ca', 'Noah', 'Patel'),
    (4, 'elise.morgan@sandrasart.ca', 'Elise', 'Morgan')
  ) AS t(bucket, email, first_name, last_name)
) AS s
WHERE o.status <> 'Pending'
  AND (o.assigned_admin_email IS NULL OR BTRIM(o.assigned_admin_email) = '')
  AND s.bucket = (o.id % 5);

-- Refresh Jordan Hale on any rows that still snapshot the old "Dev Admin" label.
UPDATE shop_orders
SET assigned_admin_first_name = 'Jordan',
    assigned_admin_last_name = 'Hale',
    date_updated = COALESCE(date_updated, NOW())
WHERE lower(assigned_admin_email) = lower('dev@sandrasart.ca')
  AND (assigned_admin_first_name = 'Dev' OR assigned_admin_last_name = 'Admin');

-- Account-linked shop orders for new auth customers (titles/ids match catalog seeds).
-- public_code from md5 seed keys keeps inserts idempotent across restarts.
INSERT INTO shop_orders (
    public_code,
    first_name, last_name, email, phone,
    artwork_id, artwork_title, total_amount, status,
    fulfillment_method, address_line1, address_line2, fulfillment_notes,
    paid_at,
    assigned_admin_email, assigned_admin_first_name, assigned_admin_last_name, assigned_at,
    access_token, access_token_expires_at,
    date_created, date_updated
)
SELECT
    v.public_code,
    v.first_name, v.last_name, v.email, v.phone,
    v.artwork_id, v.artwork_title, v.total_amount, v.status,
    v.fulfillment_method, v.address_line1, v.address_line2, v.fulfillment_notes,
    v.paid_at,
    v.assigned_admin_email, v.assigned_admin_first_name, v.assigned_admin_last_name, v.assigned_at,
    REPLACE(gen_random_uuid()::text, '-', ''), COALESCE(v.date_created, NOW()) + INTERVAL '90 days',
    v.date_created, v.date_updated
FROM (VALUES
    (
        'SO' || upper(substr(md5('seed-v17-marcus-pending'), 1, 11)),
        'Marcus', 'Cole', 'marcus.cole@example.com', '(587) 555-0101',
        4::bigint, 'Amber Grove', 2279.99, 'Pending',
        'pickup', NULL::text, NULL::text, 'Will call before pickup.',
        NOW() - INTERVAL '1 day',
        NULL::text, NULL::text, NULL::text, NULL::timestamp,
        NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
    ),
    (
        'SO' || upper(substr(md5('seed-v17-nora-preparing'), 1, 11)),
        'Nora', 'Kim', 'nora.kim@example.com', '(403) 555-0102',
        5::bigint, 'Cedar Spire', 1979.99, 'Preparing',
        'dropoff', '1208 Kensington Rd NW', 'Apt 2', 'Buzz Apt 2.',
        NOW() - INTERVAL '5 days',
        'maya.chen@sandrasart.ca', 'Maya', 'Chen', NOW() - INTERVAL '4 days',
        NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days'
    ),
    (
        'SO' || upper(substr(md5('seed-v17-ethan-ready'), 1, 11)),
        'Ethan', 'Cole', 'ethan.cole@example.com', '(825) 555-0103',
        7::bigint, 'Walnut Stream', 2419.99, 'Ready',
        'pickup', NULL::text, NULL::text, 'Ready for Saturday pickup.',
        NOW() - INTERVAL '12 days',
        'noah.patel@sandrasart.ca', 'Noah', 'Patel', NOW() - INTERVAL '10 days',
        NOW() - INTERVAL '12 days', NOW() - INTERVAL '1 day'
    ),
    (
        'SO' || upper(substr(md5('seed-v17-sofia-completed'), 1, 11)),
        'Sofia', 'Reyes', 'sofia.reyes@example.com', '(403) 555-0104',
        9::bigint, 'Oak Meridian', 1679.99, 'Completed',
        'dropoff', '301 10 Ave SW', 'Suite 410', 'Left with concierge.',
        NOW() - INTERVAL '40 days',
        'elise.morgan@sandrasart.ca', 'Elise', 'Morgan', NOW() - INTERVAL '38 days',
        NOW() - INTERVAL '40 days', NOW() - INTERVAL '30 days'
    ),
    (
        'SO' || upper(substr(md5('seed-v17-daniel-pending'), 1, 11)),
        'Daniel', 'Hart', 'daniel.hart@example.com', '(587) 555-0105',
        10::bigint, 'Riverside Console', 3649.99, 'Pending',
        'pickup', NULL::text, NULL::text, NULL::text,
        NOW() - INTERVAL '2 days',
        NULL::text, NULL::text, NULL::text, NULL::timestamp,
        NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
    )
) AS v(
    public_code, first_name, last_name, email, phone,
    artwork_id, artwork_title, total_amount, status,
    fulfillment_method, address_line1, address_line2, fulfillment_notes,
    paid_at,
    assigned_admin_email, assigned_admin_first_name, assigned_admin_last_name, assigned_at,
    date_created, date_updated
)
WHERE NOT EXISTS (
    SELECT 1 FROM shop_orders o WHERE o.public_code = v.public_code
);
