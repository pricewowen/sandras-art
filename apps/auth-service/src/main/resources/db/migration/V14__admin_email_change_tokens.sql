-- V14: Allow admin-owned email-change tokens.
-- Same verify-new-inbox flow as customers.

-- customer_id nullable so admin rows can use admin_id instead
ALTER TABLE email_change_tokens
    ALTER COLUMN customer_id DROP NOT NULL;

ALTER TABLE email_change_tokens
    ADD COLUMN IF NOT EXISTS admin_id BIGINT REFERENCES admin(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_email_change_tokens_admin ON email_change_tokens (admin_id);

-- Exactly one owner: customer XOR admin
ALTER TABLE email_change_tokens
    DROP CONSTRAINT IF EXISTS email_change_tokens_owner_chk;

ALTER TABLE email_change_tokens
    ADD CONSTRAINT email_change_tokens_owner_chk
    CHECK (
        (customer_id IS NOT NULL AND admin_id IS NULL)
        OR (customer_id IS NULL AND admin_id IS NOT NULL)
    );
