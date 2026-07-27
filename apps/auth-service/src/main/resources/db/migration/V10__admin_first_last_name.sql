-- V10: Replace admin_username with first_name and last_name.
-- Same profile model as customer. Login remains email plus password. JWT subject remains email.

ALTER TABLE admin ADD COLUMN IF NOT EXISTS first_name VARCHAR(100);
ALTER TABLE admin ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);

-- Known seed accounts: Sandra Armstrong
UPDATE admin
SET first_name = 'Sandra', last_name = 'Armstrong'
WHERE admin_email = 'admin@sandrasart.ca'
  AND (first_name IS NULL OR last_name IS NULL);

-- Known seed accounts: Dev Admin
UPDATE admin
SET first_name = 'Dev', last_name = 'Admin'
WHERE admin_email = 'dev@sandrasart.ca'
  AND (first_name IS NULL OR last_name IS NULL);

-- Any other existing rows: derive names from former username
UPDATE admin
SET first_name = COALESCE(NULLIF(TRIM(first_name), ''), INITCAP(admin_username)),
    last_name = COALESCE(NULLIF(TRIM(last_name), ''), 'Admin')
WHERE first_name IS NULL OR last_name IS NULL;

-- Require names on all admin rows
ALTER TABLE admin ALTER COLUMN first_name SET NOT NULL;
ALTER TABLE admin ALTER COLUMN last_name SET NOT NULL;

-- Remove deprecated username column
ALTER TABLE admin DROP COLUMN IF EXISTS admin_username;
