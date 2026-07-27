-- V8: Point all catalog artwork images at Azure Blob placeholders.
-- One shared blob per listing_type until real uploads replace them.

-- Shop listings share one blob image
UPDATE artwork_images AS ai
SET image_url = 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'
FROM artworks AS a
WHERE ai.artwork_id = a.id
  AND a.listing_type = 'shop';

-- Portfolio listings share one blob image
UPDATE artwork_images AS ai
SET image_url = 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'
FROM artworks AS a
WHERE ai.artwork_id = a.id
  AND a.listing_type = 'portfolio';
