-- Seed sample data for local development

-- Admin seed
INSERT INTO admin ("adminUsername", "adminEmail", "adminPasswordHash", "adminPhone")
VALUES ('sandra', 'admin@sandrasart.ca', '$2a$10$placeholder_hashed_password', '+1 403 555 0199')
    ON CONFLICT ("adminEmail") DO NOTHING;

-- Sample customer
INSERT INTO users ("userFirstName", "userLastName", "userEmail", "userPasswordHash")
VALUES ('Jane', 'Smith', 'jane@example.com', '$2a$10$placeholder_hashed_password')
    ON CONFLICT ("userEmail") DO NOTHING;

-- Sample artworks (3 categories: wall-art, table, commission)
INSERT INTO artworks ("title", "description", "dimensions", "price", "category", "medium")
VALUES
    (
        'Forest at Dusk',
        'A handcrafted wood mosaic wall panel inspired by the Alberta foothills at sunset. Composed of natural oak and walnut cross-sections arranged into a layered forest scene.',
        '8ft x 4ft',
        2500.00,
        'wall-art',
        'Oak / Walnut'
    ),
    (
        'River Table No. 3',
        'A functional dining table featuring a live-edge maple slab inlaid with a mosaic river of mixed wood cross-sections. Each piece is hand-selected for grain and tone.',
        '72in x 36in',
        3800.00,
        'table',
        'Maple / Mixed Woods'
    );

-- Sample artwork images (Azure Blob URLs — replace with real URLs after Blob is set up)
INSERT INTO artwork_images ("artworkId", "imageUrl")
VALUES
    (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-main.jpg'),
    (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-detail.jpg'),
    (2, 'https://sandrasartdev.blob.core.windows.net/artworks/river-table-no3-main.jpg');

-- Sample commission request
INSERT INTO commissions ("customerId", "description", "medium", "dimensions", "budgetRange", "timeline", "status")
VALUES
    (
        1,
        'A nature-themed wall panel for my living room, inspired by the Canadian Rockies. Earthy tones, organic shapes.',
        'Acrylic / Cedar',
        '6ft x 3ft',
        '$1,000 - $2,500',
        '3 months',
        'pending'
    );
