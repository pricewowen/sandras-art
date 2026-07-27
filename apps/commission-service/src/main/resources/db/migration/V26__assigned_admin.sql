-- Staff claim snapshot for commission requests.
-- Denormalized contact stays on the request for customer views even if the admin account changes later.
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS assigned_admin_email VARCHAR(254),
    ADD COLUMN IF NOT EXISTS assigned_admin_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_admin_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP;
