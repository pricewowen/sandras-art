-- V30: Soft-delete catalog rows created by Playwright E2E (portfolio + shop).
-- Matches titles from admin-artwork-upload and e2e-crud specs (QuotedTitleInput stores
-- outer quotes). Soft-delete keeps rows for order soft-refs (same as DELETE /artworks).
-- Does not remove Azure blobs; orphan blobs can be cleaned separately if needed.

UPDATE artworks
SET deleted_at = NOW(),
    date_updated = NOW()
WHERE deleted_at IS NULL
  AND (
       title LIKE '%E2E Test Artwork %'
    OR title LIKE '%E2E Test Listing %'
    OR title LIKE '%Calgary Forest Mosaic %'
  );
