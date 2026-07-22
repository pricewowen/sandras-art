-- One-time upload token for anonymous reference-image POST (closes IDOR on sequential ids).
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS upload_token VARCHAR(64);

CREATE UNIQUE INDEX IF NOT EXISTS idx_commission_upload_token
    ON commission_requests (upload_token)
    WHERE upload_token IS NOT NULL;
