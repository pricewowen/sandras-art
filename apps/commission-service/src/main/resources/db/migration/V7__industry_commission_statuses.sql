-- V7: Industry-standard commission status labels.
-- In review becomes In Progress. Expired becomes Closed.

ALTER TABLE commission_requests DROP CONSTRAINT IF EXISTS chk_commission_status;

-- Rename In review to In Progress
UPDATE commission_requests
SET status = 'In Progress'
WHERE status = 'In review';

-- Rename Expired to Closed
UPDATE commission_requests
SET status = 'Closed'
WHERE status = 'Expired';

-- Replace CHECK constraint with new allowed values
ALTER TABLE commission_requests
    ALTER COLUMN status SET DEFAULT 'New',
    ADD CONSTRAINT chk_commission_status
        CHECK (status IN ('New', 'In Progress', 'Accepted', 'Closed'));
