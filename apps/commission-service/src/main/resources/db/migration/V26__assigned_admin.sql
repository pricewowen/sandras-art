-- V26: Staff claim snapshot for commission requests.
-- First admin status or offer action claims the row. Unassign clears these fields.
-- Denormalized name and email stay on the request for customer status emails
-- even if the admin account changes later in auth-service.
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS assigned_admin_email VARCHAR(254),
    ADD COLUMN IF NOT EXISTS assigned_admin_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_admin_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP;
