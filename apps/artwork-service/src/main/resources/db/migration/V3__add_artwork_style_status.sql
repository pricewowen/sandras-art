-- V3: Add optional style label and required availability status to artworks.

-- Freeform style tag (e.g. Contemporary, Abstract)
ALTER TABLE artworks ADD COLUMN style VARCHAR(100);

-- Catalog availability flag used by admin and shop views
ALTER TABLE artworks ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'Available';
