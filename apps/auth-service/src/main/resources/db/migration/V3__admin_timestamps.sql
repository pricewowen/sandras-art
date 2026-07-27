-- V3: Add audit timestamps to admin table.
-- Supports Studio account lists and password-rotation timestamps.
ALTER TABLE admin
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
