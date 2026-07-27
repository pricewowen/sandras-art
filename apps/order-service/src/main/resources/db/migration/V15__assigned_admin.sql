-- V15: Staff claim snapshot for shop orders.
-- First admin status update claims the row. Unassign clears these fields.
-- Denormalized name and email stay on the order for customer status emails
-- even if the admin account changes later in auth-service.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS assigned_admin_email VARCHAR(254),
    ADD COLUMN IF NOT EXISTS assigned_admin_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_admin_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP;
