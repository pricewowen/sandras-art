-- V7: Industry-standard commission status labels
-- In review → In Progress, Expired → Closed

ALTER TABLE commission_requests DROP CONSTRAINT IF EXISTS chk_commission_status;

UPDATE commission_requests
SET status = 'In Progress'
WHERE status = 'In review';

UPDATE commission_requests
SET status = 'Closed'
WHERE status = 'Expired';

ALTER TABLE commission_requests
    ALTER COLUMN status SET DEFAULT 'New',
    ADD CONSTRAINT chk_commission_status
        CHECK (status IN ('New', 'In Progress', 'Accepted', 'Closed'));
