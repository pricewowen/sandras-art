-- V5: Add enabled column to admin table for account disable/enable support.
-- Disabled admins fail the live account-status check used by JwtAuthFilter.
ALTER TABLE admin
    ADD COLUMN IF NOT EXISTS enabled BOOLEAN NOT NULL DEFAULT TRUE;
