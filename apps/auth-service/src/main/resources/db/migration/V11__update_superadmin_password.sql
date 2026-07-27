-- V11: Stronger SUPER_ADMIN password (min 8 chars). Login email unchanged.

-- Update dev@sandrasart.ca bcrypt hash only
UPDATE admin
SET admin_password_hash = '$2b$10$gD9q9RNdPtVxvkQ91dpJae4wCn/h0DcMs9H1TF4dlapW6Lm2Dg27C',
    updated_at = NOW()
WHERE admin_email = 'dev@sandrasart.ca';
