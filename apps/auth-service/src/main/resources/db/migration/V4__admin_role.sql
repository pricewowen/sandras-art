-- V4: Add role column to admin table for ADMIN and SUPER_ADMIN JWT claims.
-- Seeds the local super admin (dev@sandrasart.ca) used for unassign overrides.

ALTER TABLE admin
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'ADMIN';

-- Seed dev super admin account (dev@sandrasart.ca).
INSERT INTO admin (admin_username, admin_email, admin_password_hash, admin_phone, role)
VALUES ('dev', 'dev@sandrasart.ca', '$2a$06$YXtAyooPMB9djxNWzgpU0e/MYK1YYS7B1UNoStVSps/YFgwYFcL2C', '+1 403 555 0100', 'SUPER_ADMIN')
ON CONFLICT (admin_email) DO NOTHING;

-- Ensure Sandra's account has ADMIN role not SUPER_ADMIN
UPDATE admin SET role = 'ADMIN' WHERE admin_email = 'admin@sandrasart.ca';

-- Index for role-based queries
CREATE INDEX IF NOT EXISTS idx_admin_role ON admin (role);
