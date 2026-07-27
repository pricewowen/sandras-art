-- V2: Add status enum values and admin_reply field for commission review flow.

-- Drop old default before renaming pending to New
ALTER TABLE commission_requests
    ALTER COLUMN status DROP DEFAULT;

-- Migrate legacy pending status to New
UPDATE commission_requests
    SET status = 'New'
    WHERE status = 'pending' OR status IS NULL;

-- Allowed status values: New, In review, Accepted, Expired
ALTER TABLE commission_requests
    ALTER COLUMN status SET DEFAULT 'New',
    ADD CONSTRAINT chk_commission_status
        CHECK (status IN ('New', 'In review', 'Accepted', 'Expired'));

-- Admin response text shown to customer on status change
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS admin_reply TEXT;

-- Add index on status for filter queries (PROJ-233)
CREATE INDEX IF NOT EXISTS idx_commission_requests_status
    ON commission_requests (status);
