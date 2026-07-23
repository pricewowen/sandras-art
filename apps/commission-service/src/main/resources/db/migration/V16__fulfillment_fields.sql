-- V16: Calgary pickup / drop-off fulfillment fields (city/province no longer required)

ALTER TABLE commission_requests
    ALTER COLUMN city DROP NOT NULL;

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS fulfillment_method VARCHAR(20);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS fulfillment_notes VARCHAR(500);
