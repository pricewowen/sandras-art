-- Staff claim snapshot for shop orders.
-- Denormalized contact stays on the order for customer views even if the admin account changes later.
ALTER TABLE shop_orders
    ADD COLUMN IF NOT EXISTS assigned_admin_email VARCHAR(254),
    ADD COLUMN IF NOT EXISTS assigned_admin_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_admin_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP;
