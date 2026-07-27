-- V25: Drop unused location columns.
-- Current fulfillment uses address_line1/2 plus fulfillment_method from V16.
ALTER TABLE commission_requests DROP COLUMN IF EXISTS city;
ALTER TABLE commission_requests DROP COLUMN IF EXISTS province;
