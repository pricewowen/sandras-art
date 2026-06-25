-- V8: Point artwork catalog images at Azure Blob URLs (dev storage account)

UPDATE artwork_images AS ai
SET image_url = 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'
FROM artworks AS a
WHERE ai.artwork_id = a.id
  AND a.listing_type = 'portfolio';

UPDATE artwork_images AS ai
SET image_url = 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'
FROM artworks AS a
WHERE ai.artwork_id = a.id
  AND a.listing_type = 'shop';
