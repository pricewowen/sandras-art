-- V25: CHECK constraints for person names and emails (aligned with FE / Emails / PersonNames).
-- Do not edit older migrations; add constraints idempotently for local and Azure DBs.

-- Person name: 2–100 chars; letters with optional space / hyphen / apostrophe separators.
-- Email: one @; local 2–64; no spaces / ..; local not start/end with .;
-- domain labels length >= 2 and not start/end with -; TLD >= 2 letters.

ALTER TABLE customer
    DROP CONSTRAINT IF EXISTS chk_customer_first_name_format;
ALTER TABLE customer
    ADD CONSTRAINT chk_customer_first_name_format
    CHECK (
        char_length(first_name) BETWEEN 2 AND 100
        AND first_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE customer
    DROP CONSTRAINT IF EXISTS chk_customer_last_name_format;
ALTER TABLE customer
    ADD CONSTRAINT chk_customer_last_name_format
    CHECK (
        char_length(last_name) BETWEEN 2 AND 100
        AND last_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE customer
    DROP CONSTRAINT IF EXISTS chk_customer_email_format;
ALTER TABLE customer
    ADD CONSTRAINT chk_customer_email_format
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

ALTER TABLE admin
    DROP CONSTRAINT IF EXISTS chk_admin_first_name_format;
ALTER TABLE admin
    ADD CONSTRAINT chk_admin_first_name_format
    CHECK (
        char_length(first_name) BETWEEN 2 AND 100
        AND first_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE admin
    DROP CONSTRAINT IF EXISTS chk_admin_last_name_format;
ALTER TABLE admin
    ADD CONSTRAINT chk_admin_last_name_format
    CHECK (
        char_length(last_name) BETWEEN 2 AND 100
        AND last_name ~ '^[[:alpha:]]+([ ''-][[:alpha:]]+)*$'
    );

ALTER TABLE admin
    DROP CONSTRAINT IF EXISTS chk_admin_email_format;
ALTER TABLE admin
    ADD CONSTRAINT chk_admin_email_format
    CHECK (
        char_length(admin_email) BETWEEN 1 AND 254
        AND (length(admin_email) - length(replace(admin_email, '@', ''))) = 1
        AND position(' ' IN admin_email) = 0
        AND position(E'\t' IN admin_email) = 0
        AND position('..' IN admin_email) = 0
        AND char_length(split_part(admin_email, '@', 1)) BETWEEN 2 AND 64
        AND left(split_part(admin_email, '@', 1), 1) <> '.'
        AND right(split_part(admin_email, '@', 1), 1) <> '.'
        AND split_part(lower(admin_email), '@', 2)
            ~ '^[^.-][^.]*[^.-](\.[^.-][^.]*[^.-])*\.[a-z]{2,}$'
    );

ALTER TABLE email_change_tokens
    DROP CONSTRAINT IF EXISTS chk_email_change_new_email_format;
ALTER TABLE email_change_tokens
    ADD CONSTRAINT chk_email_change_new_email_format
    CHECK (
        char_length(new_email) BETWEEN 1 AND 254
        AND (length(new_email) - length(replace(new_email, '@', ''))) = 1
        AND position(' ' IN new_email) = 0
        AND position(E'\t' IN new_email) = 0
        AND position('..' IN new_email) = 0
        AND char_length(split_part(new_email, '@', 1)) BETWEEN 2 AND 64
        AND left(split_part(new_email, '@', 1), 1) <> '.'
        AND right(split_part(new_email, '@', 1), 1) <> '.'
        AND split_part(lower(new_email), '@', 2)
            ~ '^[^.-][^.]*[^.-](\.[^.-][^.]*[^.-])*\.[a-z]{2,}$'
    );
