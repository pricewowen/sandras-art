---V13 commission index update

CREATE INDEX IF NOT EXISTS idx_commission_requests_status_date_created
    ON commission_requests (status, date_created DESC);
