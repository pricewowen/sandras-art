-- Customer-facing request number (SR + hex — Sandra Request). Internal id stays BIGSERIAL.

ALTER TABLE commission_requests
    ADD COLUMN IF NOT EXISTS public_code VARCHAR(16);

-- Deterministic backfill from primary key so re-runs stay stable and unique.
UPDATE commission_requests
SET public_code = 'SR' || upper(substr(md5('commission-request-' || id::text), 1, 11))
WHERE public_code IS NULL OR btrim(public_code) = '';

ALTER TABLE commission_requests
    ALTER COLUMN public_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uk_commission_requests_public_code
    ON commission_requests (public_code);
