-- V13: Composite index for commission inbox queries filtered by status and date.
-- Speeds admin GET /commissions sorted newest-first within a status bucket.
CREATE INDEX IF NOT EXISTS idx_commission_requests_status_date_created
    ON commission_requests (status, date_created DESC);
