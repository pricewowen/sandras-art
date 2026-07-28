-- V23: Seed hygiene plus more demo accounts. Do not edit older migrations.
-- Super admin display name: Dev Admin becomes Jordan Hale (login email unchanged).
-- Normalize leftover hyphen phones to frontend mask (403) 555-0148.
-- Adds 5 customers (Customer1!) and 3 desk admins (Admin123!).

-- Super admin: real person name (email and password unchanged for local docs).
UPDATE admin
SET first_name = 'Jordan',
    last_name = 'Hale',
    updated_at = NOW()
WHERE lower(admin_email) = lower('dev@sandrasart.ca')
  AND (first_name = 'Dev' OR last_name = 'Admin');

-- Customer phones become (XXX) XXX-XXXX. Fixes Ava 403-555-0148 and similar leftovers.
UPDATE customer AS c
SET phone = '(' || substr(d.digits, 1, 3) || ') '
         || substr(d.digits, 4, 3) || '-'
         || substr(d.digits, 7, 4),
    updated_at = NOW()
FROM (
  SELECT
    id,
    CASE
      WHEN length(regexp_replace(coalesce(phone, ''), '\D', '', 'g')) = 11
           AND left(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 1) = '1'
        THEN substr(regexp_replace(phone, '\D', '', 'g'), 2)
      ELSE regexp_replace(coalesce(phone, ''), '\D', '', 'g')
    END AS digits
  FROM customer
  WHERE phone IS NOT NULL
    AND BTRIM(phone) <> ''
) AS d
WHERE c.id = d.id
  AND length(d.digits) = 10
  AND c.phone !~ '^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$';

-- Admin phones use the same mask. Idempotent for already-normalized rows.
UPDATE admin AS a
SET admin_phone = '(' || substr(d.digits, 1, 3) || ') '
               || substr(d.digits, 4, 3) || '-'
               || substr(d.digits, 7, 4),
    updated_at = NOW()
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
  AND length(d.digits) = 10
  AND a.admin_phone !~ '^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$';

-- Password hashes reused from earlier seeds: Customer1! and Admin123!.
-- Customer1! hash: $2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm
-- Admin123! hash: $2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C

INSERT INTO customer (
    first_name, last_name, email, password_hash, enabled, email_verified,
    phone, address_line1, address_line2, created_at, updated_at
)
SELECT v.first_name, v.last_name, v.email, v.password_hash, TRUE, TRUE,
       v.phone, v.address_line1, v.address_line2, v.created_at, v.updated_at
FROM (VALUES
    ('Marcus', 'Cole', 'marcus.cole@example.com',
     '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
     '(587) 555-0101', '812 4 St SW', NULL,
     NOW() - INTERVAL '90 days', NOW() - INTERVAL '8 days'),
    ('Nora', 'Kim', 'nora.kim@example.com',
     '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
     '(403) 555-0102', '1208 Kensington Rd NW', 'Apt 2',
     NOW() - INTERVAL '75 days', NOW() - INTERVAL '6 days'),
    ('Ethan', 'Cole', 'ethan.cole@example.com',
     '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
     '(825) 555-0103', '45 Scenic Acres Dr NW', NULL,
     NOW() - INTERVAL '60 days', NOW() - INTERVAL '4 days'),
    ('Sofia', 'Reyes', 'sofia.reyes@example.com',
     '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
     '(403) 555-0104', '301 10 Ave SW', 'Suite 410',
     NOW() - INTERVAL '45 days', NOW() - INTERVAL '3 days'),
    ('Daniel', 'Hart', 'daniel.hart@example.com',
     '$2b$10$47pZH5tx9QFt9EIeFfIKj.6tKBgvHjH83Hy8eXb1kDmQIqrXG7DNm',
     '(587) 555-0105', '19 Auburn Bay Blvd SE', NULL,
     NOW() - INTERVAL '30 days', NOW() - INTERVAL '1 day')
) AS v(first_name, last_name, email, password_hash, phone, address_line1, address_line2, created_at, updated_at)
WHERE NOT EXISTS (
    SELECT 1 FROM customer c WHERE lower(c.email) = lower(v.email)
);

INSERT INTO admin (
    first_name, last_name, admin_email, admin_password_hash, admin_phone,
    role, enabled, created_at, updated_at
)
SELECT v.first_name, v.last_name, v.admin_email, v.admin_password_hash, v.admin_phone,
       'ADMIN', TRUE, v.created_at, v.updated_at
FROM (VALUES
    ('Maya', 'Chen', 'maya.chen@sandrasart.ca',
     '$2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C',
     '(403) 555-0201',
     NOW() - INTERVAL '50 days', NOW() - INTERVAL '2 days'),
    ('Noah', 'Patel', 'noah.patel@sandrasart.ca',
     '$2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C',
     '(587) 555-0202',
     NOW() - INTERVAL '40 days', NOW() - INTERVAL '2 days'),
    ('Elise', 'Morgan', 'elise.morgan@sandrasart.ca',
     '$2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C',
     '(825) 555-0203',
     NOW() - INTERVAL '35 days', NOW() - INTERVAL '1 day')
) AS v(first_name, last_name, admin_email, admin_password_hash, admin_phone, created_at, updated_at)
WHERE NOT EXISTS (
    SELECT 1 FROM admin a WHERE lower(a.admin_email) = lower(v.admin_email)
);
