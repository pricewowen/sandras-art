-- V27: Align seed Style and Medium with field meaning used in the admin form.
-- Style = comma-separated aesthetic keywords (not a single Abstract label, not materials).
-- Medium column stays medium in the API; values are materials lists (woods, epoxy, finishes).
-- Replaces V26 single-word styles. Keeps ~75% of active rows styled (id % 4 <> 0).

UPDATE artworks
SET style = NULL
WHERE deleted_at IS NULL
  AND (id % 4) = 0;

UPDATE artworks
SET style = (ARRAY[
    'contemporary, organic',
    'abstract, minimalist',
    'contemporary geometric, modern',
    'organic, naturalist',
    'experimental, avant garde',
    'minimalist, contemporary',
    'abstract, organic modern'
])[1 + CAST((id % 7) AS INT)]
WHERE deleted_at IS NULL
  AND (id % 4) <> 0;

-- Normalize materials (medium) to lowercase comma lists where the value is non-empty.
UPDATE artworks
SET medium = lower(btrim(regexp_replace(medium, '\s*,\s*', ', ', 'g')))
WHERE deleted_at IS NULL
  AND medium IS NOT NULL
  AND btrim(medium) <> '';
