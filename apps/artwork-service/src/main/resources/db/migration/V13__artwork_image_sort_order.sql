-- Display order for artwork gallery images (0 = primary / first thumb).
ALTER TABLE artwork_images
    ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

UPDATE artwork_images AS ai
SET sort_order = sub.rn
FROM (
    SELECT
        id,
        (ROW_NUMBER() OVER (PARTITION BY artwork_id ORDER BY id) - 1) AS rn
    FROM artwork_images
) AS sub
WHERE ai.id = sub.id;
