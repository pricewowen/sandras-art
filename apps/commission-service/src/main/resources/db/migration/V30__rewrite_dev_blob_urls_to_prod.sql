-- V29: Point commission reference image URLs at prod Blob account.
-- Blobs were copied into sandraartprodstorage/references first.
-- Additive only — does not edit prior V*.sql files.

UPDATE commission_images
SET image_url = REPLACE(
  image_url,
  'https://sandraartdevstorage.blob.core.windows.net/',
  'https://sandraartprodstorage.blob.core.windows.net/'
)
WHERE image_url LIKE 'https://sandraartdevstorage.blob.core.windows.net/%';
