-- V14: One-time upload token for anonymous reference-image POST.
-- Closes IDOR on sequential commission ids.

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS upload_token VARCHAR(64);

-- Unique token lookup when present (sparse index)
CREATE UNIQUE INDEX IF NOT EXISTS idx_commission_upload_token
    ON commission_requests (upload_token)
    WHERE upload_token IS NOT NULL;
