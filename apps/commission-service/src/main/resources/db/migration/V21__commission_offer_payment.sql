-- V21: Offer amount plus payment fields for Stripe checkout on commissions.
-- Accepted becomes In Progress after backfill so paid work stays in the desk queue.

ALTER TABLE commission_requests DROP CONSTRAINT IF EXISTS chk_commission_status;

-- Accepted becomes In Progress (offer or payment path replaces the old Accepted label).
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
