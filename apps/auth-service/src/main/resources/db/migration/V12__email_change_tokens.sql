-- V12: Tokens for customer email-change confirmation (verify the new inbox).
-- Link in the confirm email points here before auth-service swaps customer.email.
CREATE TABLE IF NOT EXISTS email_change_tokens (
    id          BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customer(id) ON DELETE CASCADE,
    token       VARCHAR(255) NOT NULL UNIQUE,
    new_email   VARCHAR(254) NOT NULL,
    expires_at  TIMESTAMP NOT NULL,
    used        BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_change_tokens_token ON email_change_tokens (token);
CREATE INDEX IF NOT EXISTS idx_email_change_tokens_customer ON email_change_tokens (customer_id);
