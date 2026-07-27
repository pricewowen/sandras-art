-- V21: Offer amount + payment fields. Accepted becomes In Progress after backfill.

ALTER TABLE commission_requests DROP CONSTRAINT IF EXISTS chk_commission_status;

UPDATE commission_requests
SET status = 'In Progress'
WHERE status = 'Accepted';

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS offer_amount NUMERIC(10, 2),
    ADD COLUMN IF NOT EXISTS offer_sent_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS stripe_checkout_session_id VARCHAR(255);

ALTER TABLE commission_requests
    ALTER COLUMN status SET DEFAULT 'New',
    ADD CONSTRAINT chk_commission_status
        CHECK (status IN ('New', 'Awaiting Payment', 'In Progress', 'Closed'));
