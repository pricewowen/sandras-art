-- V24: Super admin display name Super Admin for local desk.
-- Email and password stay unchanged (dev@sandrasart.ca).

UPDATE admin
SET first_name = 'Super',
    last_name = 'Admin',
    updated_at = NOW()
WHERE lower(admin_email) = lower('dev@sandrasart.ca')
  AND upper(trim(role)) = 'SUPER_ADMIN';
