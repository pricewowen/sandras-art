-- V11: Stronger SUPER_ADMIN password (min 8 chars). Login email unchanged.
-- Local desk login for dev@sandrasart.ca only. Does not touch the sandra admin row.

-- Update bcrypt hash for the seeded SUPER_ADMIN so documented local credentials stay valid.
UPDATE admin
SET admin_password_hash = '$2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C',
    updated_at = NOW()
WHERE admin_email = 'dev@sandrasart.ca';
