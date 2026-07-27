-- V3: Optional sizing and scheduling fields for commission requests.
-- Later removed in V8 when API stopped using these columns.

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS height NUMERIC(10,2),
    ADD COLUMN IF NOT EXISTS width NUMERIC(10,2),
    ADD COLUMN IF NOT EXISTS length NUMERIC(10,2),
    ADD COLUMN IF NOT EXISTS start_date DATE,
    ADD COLUMN IF NOT EXISTS end_date DATE,
    ADD COLUMN IF NOT EXISTS additional_notes TEXT;
