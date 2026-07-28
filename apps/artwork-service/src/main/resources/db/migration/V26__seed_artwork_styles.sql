-- V26: Backfill catalog Style on most seed pieces (~75%).
-- Style is a freeform aesthetic label (see V3), not materials or category.
-- Only the removed V18 admin-test fixtures previously set style.

UPDATE artworks
SET style = (ARRAY[
    'Abstract',
    'Contemporary',
    'Contemporary Geometric',
    'Minimalist',
    'Organic Modern',
    'Experimental',
    'Naturalist'
])[1 + CAST((id % 7) AS INT)]
WHERE deleted_at IS NULL
  AND (style IS NULL OR btrim(style) = '')
  AND (id % 4) <> 0;
