-- V16: Multi-image galleries (2–4 per catalog piece) + quote portfolio titles as "Name".
-- Reuses the shared watermarked seed blobs from V15 (listings/0 + pieces/0).

-- Portfolio and works titles wrapped as "Existing Name" (strip any prior outer quotes first)
UPDATE artworks
SET title = '"' || trim(both '"' from trim(title)) || '"'
WHERE listing_type = 'portfolio'
  AND deleted_at IS NULL
  AND coalesce(trim(title), '') <> '';

-- Clear existing catalog images before multi-image rebuild
DELETE FROM artwork_images ai
USING artworks a
WHERE ai.artwork_id = a.id
  AND a.listing_type IN ('shop', 'portfolio')
  AND a.deleted_at IS NULL;

-- Active catalog rows with deterministic image count (2 to 4 per piece)
WITH catalog AS (
  SELECT
    a.id,
    a.listing_type,
    CASE
      WHEN lower(coalesce(a.category, '')) = 'table' THEN 'table'
      ELSE 'wall'
    END AS kind,
    -- Most pieces get 2–4 images (deterministic from id)
    2 + CAST((a.id % 3) AS INTEGER) AS n_images
  FROM artworks a
  WHERE a.deleted_at IS NULL
    AND a.listing_type IN ('shop', 'portfolio')
),
-- Expand each piece into sort_order slots 0 through n_images minus 1
slots AS (
  SELECT
    c.id,
    c.listing_type,
    c.kind,
    c.n_images,
    s.sort_order
  FROM catalog c
  CROSS JOIN LATERAL generate_series(0, c.n_images - 1) AS s(sort_order)
),
-- Assign blob URL per slot using id plus sort_order for variety
picked AS (
  SELECT
    id,
    sort_order,
    CASE
      WHEN kind = 'table' THEN
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/7c4e9a12-3b8f-4d21-9e56-a1c2d3e4f501.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/e8f1a2b3-c4d5-4e6f-8790-aabbccddeeff.jpg'
        ])[1 + ((id + sort_order) % 2)]
      WHEN listing_type = 'shop' THEN
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/9d2b6f40-8e17-4a53-b0c1-d4e5f6071823.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/5a1c8e77-2f49-4b6d-91e0-334455667788.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/f1e2d3c4-b5a6-4789-8c0d-112233445566.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/0b3d5f17-89ab-4cde-9012-3456789abcde.jpg'
        ])[1 + ((id + sort_order) % 4)]
      ELSE
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/0b3d5f17-89ab-4cde-9012-3456789abcde.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/f1e2d3c4-b5a6-4789-8c0d-112233445566.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/9d2b6f40-8e17-4a53-b0c1-d4e5f6071823.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/5a1c8e77-2f49-4b6d-91e0-334455667788.jpg'
        ])[1 + ((id + sort_order) % 4)]
    END AS image_url
  FROM slots
)
INSERT INTO artwork_images (artwork_id, image_url, sort_order)
SELECT id, image_url, sort_order
FROM picked
ORDER BY id, sort_order;
