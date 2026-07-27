-- V28: Phone and fulfillment hygiene, staff claims on advanced requests, account-linked seeds.
-- Matches auth-service V23 staff snapshots (Sandra, Jordan, Maya, Noah, Elise).
-- Does not edit older migrations. Safe to re-run inserts via public_code NOT EXISTS.

-- Phones become frontend mask (XXX) XXX-XXXX. Fixes Ava 403-555-0148 and leftovers.
UPDATE commission_requests AS c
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
  FROM commission_requests
  WHERE phone IS NOT NULL
    AND BTRIM(phone) <> ''
) AS d
WHERE c.id = d.id
  AND length(d.digits) = 10
  AND c.phone !~ '^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$';

-- Fulfillment required by current site flow: dropoff when address present, else pickup.
UPDATE commission_requests
SET fulfillment_method = 'dropoff',
    date_updated = COALESCE(date_updated, NOW())
WHERE (fulfillment_method IS NULL OR BTRIM(fulfillment_method) = '')
  AND address_line1 IS NOT NULL
  AND BTRIM(address_line1) <> '';

UPDATE commission_requests
SET fulfillment_method = 'pickup',
    date_updated = COALESCE(date_updated, NOW())
WHERE (fulfillment_method IS NULL OR BTRIM(fulfillment_method) = '');

-- In Progress without offer or reply is not a valid desk path. Return those rows to New.
UPDATE commission_requests
SET status = 'New',
    offer_amount = NULL,
    offer_sent_at = NULL,
    paid_at = NULL,
    admin_reply = NULL,
    assigned_admin_email = NULL,
    assigned_admin_first_name = NULL,
    assigned_admin_last_name = NULL,
    assigned_at = NULL,
    date_updated = NOW()
WHERE status = 'In Progress'
  AND (admin_reply IS NULL OR BTRIM(admin_reply) = '')
  AND offer_amount IS NULL;

-- Claim advanced requests with real staff snapshots (round-robin by id % 5).
UPDATE commission_requests AS c
SET assigned_admin_email = s.email,
    assigned_admin_first_name = s.first_name,
    assigned_admin_last_name = s.last_name,
    assigned_at = COALESCE(c.assigned_at, c.offer_sent_at, c.date_updated, c.date_created, NOW()),
    date_updated = COALESCE(c.date_updated, NOW())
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
WHERE c.status <> 'New'
  AND (c.assigned_admin_email IS NULL OR BTRIM(c.assigned_admin_email) = '')
  AND s.bucket = (c.id % 5);

-- Refresh Jordan Hale on any rows that still snapshot the old "Dev Admin" label.
UPDATE commission_requests
SET assigned_admin_first_name = 'Jordan',
    assigned_admin_last_name = 'Hale',
    date_updated = COALESCE(date_updated, NOW())
WHERE lower(assigned_admin_email) = lower('dev@sandrasart.ca')
  AND (assigned_admin_first_name = 'Dev' OR assigned_admin_last_name = 'Admin');

-- Account-linked commissions for the five new auth customers.
INSERT INTO commission_requests (
    public_code,
    first_name, last_name, email, phone,
    piece_type, dimensions, shape, width, height, diameter, dim_unit,
    color_preferences, style_preferences, timeline, budget_range, description,
    status, admin_reply, offer_amount, offer_sent_at, paid_at,
    fulfillment_method, address_line1, address_line2, fulfillment_notes,
    assigned_admin_email, assigned_admin_first_name, assigned_admin_last_name, assigned_at,
    access_token, access_token_expires_at,
    date_created, date_updated
)
SELECT
    v.public_code,
    v.first_name, v.last_name, v.email, v.phone,
    v.piece_type, v.dimensions, v.shape, v.width, v.height, v.diameter, v.dim_unit,
    v.color_preferences, v.style_preferences, v.timeline, v.budget_range, v.description,
    v.status, v.admin_reply, v.offer_amount, v.offer_sent_at, v.paid_at,
    v.fulfillment_method, v.address_line1, v.address_line2, v.fulfillment_notes,
    v.assigned_admin_email, v.assigned_admin_first_name, v.assigned_admin_last_name, v.assigned_at,
    REPLACE(gen_random_uuid()::text, '-', ''), NOW() + INTERVAL '30 days',
    v.date_created, v.date_updated
FROM (VALUES
    (
        'SR' || upper(substr(md5('seed-v28-marcus-new'), 1, 11)),
        'Marcus', 'Cole', 'marcus.cole@example.com', '(587) 555-0101',
        'Wall Art', '30 x 40 in', 'rectangle', '30', '40', NULL::text, 'in',
        'Walnut, soft maple, charcoal epoxy',
        'Modern geometric mosaic for a condo living room',
        'Within 3 months',
        'CA$2,000 - CA$3,000',
        'Looking for a bold living-room panel with walnut cookies and a thin charcoal epoxy river. Matte finish preferred for evening light.',
        'New', NULL::text, NULL::numeric, NULL::timestamp, NULL::timestamp,
        'pickup', NULL::text, NULL::text, 'Studio pickup once ready.',
        NULL::text, NULL::text, NULL::text, NULL::timestamp,
        NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days'
    ),
    (
        'SR' || upper(substr(md5('seed-v28-nora-awaiting'), 1, 11)),
        'Nora', 'Kim', 'nora.kim@example.com', '(403) 555-0102',
        'Table', '42 in diameter', 'circle', NULL::text, NULL::text, '42', 'in',
        'Ash field, walnut accents, clear epoxy',
        'Round breakfast table with a narrow river',
        'Flexible',
        'CA$3,500 - CA$5,000',
        'Need a durable round breakfast top for daily use. Prefer calm ash grain with a narrow clear epoxy detail and walnut edge accents.',
        'Awaiting Payment',
        'Happy to take this on for CA$4,199.99. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.',
        4199.99, NOW() - INTERVAL '3 days', NULL::timestamp,
        'dropoff', '1208 Kensington Rd NW', 'Apt 2', 'Buzz Apt 2 on arrival.',
        'maya.chen@sandrasart.ca', 'Maya', 'Chen', NOW() - INTERVAL '3 days',
        NOW() - INTERVAL '14 days', NOW() - INTERVAL '3 days'
    ),
    (
        'SR' || upper(substr(md5('seed-v28-ethan-progress'), 1, 11)),
        'Ethan', 'Cole', 'ethan.cole@example.com', '(825) 555-0103',
        'Wall Art', '24 x 36 in', 'rectangle', '24', '36', NULL::text, 'in',
        'Warm maple, soft walnut',
        'Hallway panel with organic wood cookies',
        'Within 2 months',
        'CA$1,800 - CA$2,600',
        'Commissioning a vertical hallway panel with warm maple cookies and soft walnut accents. Low-glare matte finish preferred under hallway lights.',
        'In Progress',
        'Happy to take this on for CA$2,249.99. Pay through your account to start. I''ll follow up from hello@sandraarmstrong.com.',
        2249.99, NOW() - INTERVAL '20 days', NOW() - INTERVAL '18 days',
        'pickup', NULL::text, NULL::text, 'Will pick up after curing.',
        'noah.patel@sandrasart.ca', 'Noah', 'Patel', NOW() - INTERVAL '20 days',
        NOW() - INTERVAL '28 days', NOW() - INTERVAL '5 days'
    ),
    (
        'SR' || upper(substr(md5('seed-v28-sofia-closed'), 1, 11)),
        'Sofia', 'Reyes', 'sofia.reyes@example.com', '(403) 555-0104',
        'Wall Art', '48 x 18 in', 'rectangle', '48', '18', NULL::text, 'in',
        'Turquoise epoxy, pale birch',
        'Wide landscape panel for above a sofa',
        'ASAP',
        'CA$2,500 - CA$4,000',
        'Hoping for a wide landscape mosaic with pale birch cookies and a turquoise epoxy river. Timeline is tight because of a renovation deadline next month.',
        'Closed',
        'I can''t take this on right now. Feel free to submit a new request later.',
        NULL::numeric, NULL::timestamp, NULL::timestamp,
        'dropoff', '301 10 Ave SW', 'Suite 410', 'Concierge can hold packages.',
        'elise.morgan@sandrasart.ca', 'Elise', 'Morgan', NOW() - INTERVAL '9 days',
        NOW() - INTERVAL '12 days', NOW() - INTERVAL '9 days'
    ),
    (
        'SR' || upper(substr(md5('seed-v28-daniel-new'), 1, 11)),
        'Daniel', 'Hart', 'daniel.hart@example.com', '(587) 555-0105',
        'Table', '60 x 36 in', 'rectangle', '60', '36', NULL::text, 'in',
        'Walnut slab look, clear epoxy fill',
        'Dining table with live-edge character',
        'Within 6 months',
        'CA$5,000 - CA$7,500',
        'Looking for a rectangular dining top with live-edge character and clear epoxy fills for knots. Needs to seat six comfortably for family dinners.',
        'New', NULL::text, NULL::numeric, NULL::timestamp, NULL::timestamp,
        'pickup', NULL::text, NULL::text, 'Studio pickup preferred.',
        NULL::text, NULL::text, NULL::text, NULL::timestamp,
        NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
    )
) AS v(
    public_code, first_name, last_name, email, phone,
    piece_type, dimensions, shape, width, height, diameter, dim_unit,
    color_preferences, style_preferences, timeline, budget_range, description,
    status, admin_reply, offer_amount, offer_sent_at, paid_at,
    fulfillment_method, address_line1, address_line2, fulfillment_notes,
    assigned_admin_email, assigned_admin_first_name, assigned_admin_last_name, assigned_at,
    date_created, date_updated
)
WHERE NOT EXISTS (
    SELECT 1 FROM commission_requests c WHERE c.public_code = v.public_code
);
