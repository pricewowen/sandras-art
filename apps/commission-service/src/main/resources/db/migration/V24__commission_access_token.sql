-- Guest email-link access for track/pay without an account.
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS access_token VARCHAR(64);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS access_token_expires_at TIMESTAMP;

CREATE UNIQUE INDEX IF NOT EXISTS idx_commission_access_token
    ON commission_requests (access_token)
    WHERE access_token IS NOT NULL;

-- Backfill open/demo rows so existing seeds get guest links after restart.
UPDATE commission_requests
SET
    access_token = REPLACE(gen_random_uuid()::text, '-', ''),
    access_token_expires_at = NOW() + INTERVAL '30 days'
WHERE access_token IS NULL;
