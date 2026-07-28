-- V15: Assign watermarked seed blobs (shared pool under listings/0 and pieces/0)
-- Uploaded outside Flyway. URLs below must match Azure blob names exactly.
-- Tables get table photos. Wall-art and other non-table pieces get panel photos.
-- Within each kind, images rotate so shop/portfolio catalogs stay evenly mixed.

-- Remove existing shop and portfolio images before reassignment
DELETE FROM artwork_images ai
USING artworks a
WHERE ai.artwork_id = a.id
  AND a.listing_type IN ('shop', 'portfolio')
  AND a.deleted_at IS NULL;

-- Rank each active catalog row by listing_type and wall vs table category
WITH ranked AS (
  SELECT
    a.id,
    a.listing_type,
    CASE
      WHEN lower(coalesce(a.category, '')) = 'table' THEN 'table'
      ELSE 'wall'
    END AS kind,
    (ROW_NUMBER() OVER (
      PARTITION BY
        a.listing_type,
        CASE
          WHEN lower(coalesce(a.category, '')) = 'table' THEN 'table'
          ELSE 'wall'
        END
      ORDER BY a.id
    ) - 1) AS idx
  FROM artworks a
  WHERE a.deleted_at IS NULL
    AND a.listing_type IN ('shop', 'portfolio')
),
-- Pick rotating blob URL from shared pool based on kind and listing_type
picked AS (
  SELECT
    id,
    CASE
      WHEN kind = 'table' AND listing_type = 'shop' THEN
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/7c4e9a12-3b8f-4d21-9e56-a1c2d3e4f501.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/e8f1a2b3-c4d5-4e6f-8790-aabbccddeeff.jpg'
        ])[1 + (idx % 2)]
      WHEN kind = 'table' AND listing_type = 'portfolio' THEN
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/e8f1a2b3-c4d5-4e6f-8790-aabbccddeeff.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/7c4e9a12-3b8f-4d21-9e56-a1c2d3e4f501.jpg'
        ])[1 + (idx % 2)]
      WHEN kind = 'wall' AND listing_type = 'shop' THEN
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/9d2b6f40-8e17-4a53-b0c1-d4e5f6071823.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/5a1c8e77-2f49-4b6d-91e0-334455667788.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/f1e2d3c4-b5a6-4789-8c0d-112233445566.jpg'
        ])[1 + (idx % 3)]
      ELSE
        (ARRAY[
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/0b3d5f17-89ab-4cde-9012-3456789abcde.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/pieces/0/f1e2d3c4-b5a6-4789-8c0d-112233445566.jpg',
          'https://sandraartdevstorage.blob.core.windows.net/artworks/listings/0/9d2b6f40-8e17-4a53-b0c1-d4e5f6071823.jpg'
        ])[1 + (idx % 3)]
    END AS image_url
  FROM ranked
)
-- One primary image per catalog row (sort_order 0)
INSERT INTO artwork_images (artwork_id, image_url, sort_order)
SELECT id, image_url, 0
FROM picked;
