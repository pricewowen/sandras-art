-- V2: Add status enum values, admin_reply field for commission review flow

-- Drop old default and constraint if any, then update existing rows to 'New'
ALTER TABLE commission_requests
    ALTER COLUMN status DROP DEFAULT;

UPDATE commission_requests
    SET status = 'New'
    WHERE status = 'pending' OR status IS NULL;

-- Set new default and add CHECK constraint for allowed status values
ALTER TABLE commission_requests
    ALTER COLUMN status SET DEFAULT 'New',
    ADD CONSTRAINT chk_commission_status
        CHECK (status IN ('New', 'In review', 'Accepted', 'Expired'));

-- Add admin_reply column for storing admin response text
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS admin_reply TEXT;

-- Add index on status for filter queries (PROJ-233)
CREATE INDEX IF NOT EXISTS idx_commission_requests_status
    ON commission_requests (status);
