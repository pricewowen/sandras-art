-- Drop unused location columns (fulfillment uses address_line1/2).
ALTER TABLE commissions DROP COLUMN IF EXISTS city;
ALTER TABLE commissions DROP COLUMN IF EXISTS province;
