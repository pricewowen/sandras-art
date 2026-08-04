-- V35: Require non-blank artwork descriptions (aligned with create/update @NotBlank).
-- Fill legacy null/blank rows so the NOT NULL constraint can apply.

UPDATE artworks
SET description = 'Description needed'
WHERE description IS NULL
   OR btrim(description) = '';

ALTER TABLE artworks
    ALTER COLUMN description SET NOT NULL;

ALTER TABLE artworks
    DROP CONSTRAINT IF EXISTS chk_artworks_description_not_blank;

ALTER TABLE artworks
    ADD CONSTRAINT chk_artworks_description_not_blank
    CHECK (char_length(btrim(description)) >= 1 AND char_length(description) <= 2000);
