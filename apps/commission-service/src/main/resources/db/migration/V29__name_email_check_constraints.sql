-- V29: CHECK constraints for commission request names and emails
-- (aligned with FE / Emails / PersonNames). Idempotent DROP + ADD.

ALTER TABLE commission_requests
    DROP CONSTRAINT IF EXISTS chk_commission_first_name_format;
ALTER TABLE commission_requests
    ADD CONSTRAINT chk_commission_first_name_format
    CHECK (
        char_length(first_name) BETWEEN 2 AND 100
        AND first_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE commission_requests
    DROP CONSTRAINT IF EXISTS chk_commission_last_name_format;
ALTER TABLE commission_requests
    ADD CONSTRAINT chk_commission_last_name_format
    CHECK (
        char_length(last_name) BETWEEN 2 AND 100
        AND last_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE commission_requests
    DROP CONSTRAINT IF EXISTS chk_commission_email_format;
ALTER TABLE commission_requests
    ADD CONSTRAINT chk_commission_email_format
    CHECK (
        char_length(email) BETWEEN 1 AND 254
        AND (length(email) - length(replace(email, '@', ''))) = 1
        AND position(' ' IN email) = 0
        AND position(E'\t' IN email) = 0
        AND position('..' IN email) = 0
        AND char_length(split_part(email, '@', 1)) BETWEEN 2 AND 64
        AND left(split_part(email, '@', 1), 1) <> '.'
        AND right(split_part(email, '@', 1), 1) <> '.'
        AND split_part(lower(email), '@', 2)
            ~ '^[^.-][^.]*[^.-](\.[^.-][^.]*[^.-])*\.[a-z]{2,}$'
    );
