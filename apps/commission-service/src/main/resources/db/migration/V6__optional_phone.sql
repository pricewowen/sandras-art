-- V6: Allow commission submissions without inventing phone or dimensions placeholders.
-- Empty phone and blank dimensions become valid so guests are not forced to fake data.
ALTER TABLE commission_requests
    ALTER COLUMN phone DROP NOT NULL;
