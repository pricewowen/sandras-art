-- V1: Initial artwork service schema (artwork_db only).
-- Creates core catalog tables for pieces and their gallery images.
-- Sold shop pieces later soft-ref into order-service via artwork_id (no cross-DB FK).

-- Main catalog row: title, pricing, category, and freeform dimensions text.
CREATE TABLE IF NOT EXISTS artworks (
    id           BIGSERIAL PRIMARY KEY,
    title        VARCHAR(150)  NOT NULL,
    description  TEXT,
    dimensions   VARCHAR(100),
    price        NUMERIC(10,2) NOT NULL,
    category     VARCHAR(100),
    medium       VARCHAR(100)  NOT NULL,
    date_created TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated TIMESTAMP     DEFAULT now() NOT NULL
);

-- One-to-many image URLs per artwork (cascade delete when parent row removed).
CREATE TABLE IF NOT EXISTS artwork_images (
    id           BIGSERIAL PRIMARY KEY,
    artwork_id   BIGINT       NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
    image_url    VARCHAR(500)  NOT NULL,
    date_created TIMESTAMP     DEFAULT now() NOT NULL
);
