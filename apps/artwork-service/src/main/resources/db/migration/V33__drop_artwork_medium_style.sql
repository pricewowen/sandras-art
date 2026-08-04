-- V33: Drop legacy freeform medium/style columns (data lives in join tables).

ALTER TABLE artworks DROP COLUMN IF EXISTS medium;
ALTER TABLE artworks DROP COLUMN IF EXISTS style;
