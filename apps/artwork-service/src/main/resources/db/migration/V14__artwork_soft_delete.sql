-- Soft-delete: keep artwork rows so order soft-refs (artwork_id) never point at missing catalog rows.
-- Catalog queries filter deleted_at IS NULL. Image blobs are removed separately after commit.

ALTER TABLE artworks
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP NULL;

CREATE INDEX IF NOT EXISTS idx_artworks_not_deleted
    ON artworks (listing_type, id)
    WHERE deleted_at IS NULL;
