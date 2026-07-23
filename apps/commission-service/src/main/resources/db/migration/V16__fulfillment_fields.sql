-- V16: Calgary pickup and drop-off fulfillment fields.
-- City and province no longer required when customer chooses pickup.

ALTER TABLE commission_requests
    ALTER COLUMN city DROP NOT NULL;

-- How the piece is delivered: pickup, drop-off, shipping, etc.
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS fulfillment_method VARCHAR(20);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

-- Freeform notes for delivery or pickup instructions
ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS fulfillment_notes VARCHAR(500);
