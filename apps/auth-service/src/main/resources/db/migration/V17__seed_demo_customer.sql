-- V17: Demo customer for account order and commission history testing.
-- Login: ava.reed@example.com / Customer1!
-- Same identity is used in order-service and commission-service demo seeds.

INSERT INTO customer (
    first_name,
    last_name,
    email,
    password_hash,
    enabled,
    email_verified,
    phone,
    city,
    province,
    postal_code,
    address_line1,
    address_line2,
    created_at,
    updated_at
)
SELECT
    'Ava',
    'Reed',
    'ava.reed@example.com',
    '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
    TRUE,
    TRUE,
    '403-555-0148',
    'Calgary',
    'AB',
    'T2G 0X8',
    '214 11 Ave SE',
    'Unit 3',
    NOW() - INTERVAL '140 days',
    NOW() - INTERVAL '5 days'
WHERE NOT EXISTS (
    SELECT 1 FROM customer WHERE lower(email) = lower('ava.reed@example.com')
);
