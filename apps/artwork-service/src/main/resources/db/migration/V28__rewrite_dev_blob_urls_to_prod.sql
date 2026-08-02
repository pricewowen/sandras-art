-- V26: Point catalog image URLs at prod Blob account (Owen / go-live).
-- App Settings already use sandraartprodstorage for new uploads; seeded rows still
-- referenced sandraartdevstorage. Copy blobs into prod artworks/ first, then apply.
-- Does not edit prior V*.sql files.

UPDATE artwork_images
SET image_url = REPLACE(
  image_url,
  'https://sandraartdevstorage.blob.core.windows.net/',
  'https://sandraartprodstorage.blob.core.windows.net/'
)
WHERE image_url LIKE 'https://sandraartdevstorage.blob.core.windows.net/%';

-- Legacy seed host from early migrations (if any rows remain).
UPDATE artwork_images
SET image_url = REPLACE(
  image_url,
  'https://sandrasartdev.blob.core.windows.net/',
  'https://sandraartprodstorage.blob.core.windows.net/'
)
WHERE image_url LIKE 'https://sandrasartdev.blob.core.windows.net/%';
