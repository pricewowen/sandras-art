-- Drop unused location columns (fulfillment uses address_line1/2).
ALTER TABLE commission_requests DROP COLUMN IF EXISTS city;
ALTER TABLE commission_requests DROP COLUMN IF EXISTS province;
