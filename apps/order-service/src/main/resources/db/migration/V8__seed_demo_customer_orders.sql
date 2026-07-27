-- V8: Shop orders for demo customer ava.reed@example.com (auth-service seed).
-- Timeline uses pre-V13 labels (Delivered, Shipped, Processing) then remaps in V13.
-- Titles and prices match current artwork catalog shop pieces.
-- Delete-then-insert keeps the demo set idempotent on re-seeded local DBs.

DELETE FROM shop_orders
WHERE lower(email) = lower('ava.reed@example.com');

INSERT INTO shop_orders (
    first_name,
    last_name,
    email,
    phone,
    artwork_id,
    artwork_title,
    total_amount,
    status,
    fulfillment_method,
    address_line1,
    address_line2,
    fulfillment_notes,
    date_created,
    date_updated
)
VALUES
(
    'Ava',
    'Reed',
    'ava.reed@example.com',
    '403-555-0148',
    11,
    'Aspen Hearth',
    2890.00,
    'Delivered',
    'dropoff',
    '214 11 Ave SE',
    'Unit 3',
    'Leave with building concierge if nobody is home.',
    NOW() - INTERVAL '95 days',
    NOW() - INTERVAL '88 days'
),
(
    'Ava',
    'Reed',
    'ava.reed@example.com',
    '403-555-0148',
    8,
    'Birch Horizon',
    2340.00,
    'Shipped',
    'pickup',
    NULL,
    NULL,
    'Will pick up Saturday morning.',
    NOW() - INTERVAL '18 days',
    NOW() - INTERVAL '3 days'
),
(
    'Ava',
    'Reed',
    'ava.reed@example.com',
    '403-555-0148',
    6,
    'Maple Current',
    2150.00,
    'Processing',
    'dropoff',
    '214 11 Ave SE',
    'Unit 3',
    'Call on arrival.',
    NOW() - INTERVAL '4 days',
    NOW() - INTERVAL '1 day'
);
