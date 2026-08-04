-- V31: Controlled materials and styles vocabularies with join tables.
-- Replaces freeform artworks.medium / artworks.style (dropped in V33 after backfill).

CREATE TABLE materials (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_materials_name_lower ON materials (lower(name));

CREATE TABLE styles (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_styles_name_lower ON styles (lower(name));

CREATE TABLE artwork_materials (
    artwork_id  BIGINT NOT NULL REFERENCES artworks (id) ON DELETE CASCADE,
    material_id BIGINT NOT NULL REFERENCES materials (id) ON DELETE CASCADE,
    PRIMARY KEY (artwork_id, material_id)
);

CREATE INDEX idx_artwork_materials_material ON artwork_materials (material_id);

CREATE TABLE artwork_styles (
    artwork_id BIGINT NOT NULL REFERENCES artworks (id) ON DELETE CASCADE,
    style_id   BIGINT NOT NULL REFERENCES styles (id) ON DELETE CASCADE,
    PRIMARY KEY (artwork_id, style_id)
);

CREATE INDEX idx_artwork_styles_style ON artwork_styles (style_id);
