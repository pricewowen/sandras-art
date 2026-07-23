-- V2: Seed admin record for future DB-backed login.
-- ON CONFLICT skips insert if admin@sandrasart.ca already exists.

INSERT INTO admin (admin_username, admin_email, admin_password_hash, admin_phone)
VALUES ('sandra', 'admin@sandrasart.ca', '$2a$06$YXtAyooPMB9djxNWzgpU0e/MYK1YYS7B1UNoStVSps/YFgwYFcL2C', '+1 403 555 0199')
ON CONFLICT (admin_email) DO NOTHING;
