-- V6: Allow commission submissions without inventing phone or dimensions placeholders.

ALTER TABLE commission_requests
  ALTER COLUMN phone DROP NOT NULL;
