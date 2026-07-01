-- V1: Artwork service schema (artwork_db only)

CREATE TABLE artworks (
    id           BIGSERIAL PRIMARY KEY,
    title        VARCHAR(150)  NOT NULL,
    description  TEXT,
    additional_notes TEXT,
    dimensions   VARCHAR(100),
    height       NUMERIC(10,2),
    width        NUMERIC(10,2),
    length       NUMERIC(10,2),
    price        NUMERIC(10,2) NOT NULL,
    category     VARCHAR(100),
    medium       VARCHAR(100)  NOT NULL,
    status       VARCHAR(50) DEFAULT 'ACTIVE',
    is_available BOOLEAN DEFAULT TRUE,
    date_created TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated TIMESTAMP     DEFAULT now() NOT NULL
);

CREATE TABLE artwork_images (
    id           BIGSERIAL PRIMARY KEY,
    artwork_id   BIGINT       NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
    image_url    VARCHAR(500)  NOT NULL,
    date_created TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated TIMESTAMP     DEFAULT now() NOT NULL
);
