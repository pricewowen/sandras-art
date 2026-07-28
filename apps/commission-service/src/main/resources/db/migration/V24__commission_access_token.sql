-- V24: Guest email-link access for commission track and pay without a JWT account.
-- Token is high-entropy. App serves guest routes with a 30-day expiry on mint.
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS access_token VARCHAR(64);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS access_token_expires_at TIMESTAMP;

-- Unique only when present so multiple NULL tokens stay allowed.
CREATE UNIQUE INDEX IF NOT EXISTS idx_commission_access_token
    ON commission_requests (access_token)
    WHERE access_token IS NOT NULL;

-- Backfill open/demo rows so existing seeds get guest links after restart.
-- 30 days matches commission ACCESS_TOKEN_DAYS on mint or offer resend.
UPDATE commission_requests
SET
    access_token = REPLACE(gen_random_uuid()::text, '-', ''),
    access_token_expires_at = NOW() + INTERVAL '30 days'
WHERE access_token IS NULL;
