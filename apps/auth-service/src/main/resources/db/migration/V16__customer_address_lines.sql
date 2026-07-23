-- V16: Calgary drop-off address lines on customer profile (prefill commission / shop forms)

ALTER TABLE customer
    ADD COLUMN IF NOT EXISTS address_line1 VARCHAR(200);

ALTER TABLE customer
    ADD COLUMN IF NOT EXISTS address_line2 VARCHAR(200);

UPDATE customer
SET address_line1 = LEFT(TRIM(shipping_address), 200)
WHERE address_line1 IS NULL
  AND shipping_address IS NOT NULL
  AND TRIM(shipping_address) <> '';
