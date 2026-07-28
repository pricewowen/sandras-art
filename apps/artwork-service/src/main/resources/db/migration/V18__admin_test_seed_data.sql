-- V18: Admin test fixtures for CRUD endpoint verification.
-- Three portfolio pieces with varied image counts and field values.

-- Test rows: DELETE target, PUT target, and long-description layout stress test
INSERT INTO artworks (title, description, dimensions, price, category,
                      medium, listing_type, status, style, shop_status)
VALUES
    (
        'ADMIN TEST 1',
        'Isolated data fixture designed to test the DELETE endpoint execution.' ||
        ' Removing this item should automatically cascade delete its 2 associated images ' ||
        'without leaving orphan records.',
        '12 x 12 in',
        150.00,
        'table-art',
        'Scrap pine',
        'portfolio',
        'Available',
        'Experimental',
        NULL
    ),
    (
        'ADMIN TEST 2',
        'Target record for verifying PUT requests. Use this row to test modifying ' ||
        'text fields, shifting prices, updating styles, and appending or swapping active image ' ||
        'array elements.',
        '24 x 24 in',
        450.00,
        'table-art',
        'Reclaimed oak',
        'portfolio',
        'Not Available',
        'Abstract',
        NULL
    ),
    (
        'ADMIN TEST 3',
        'Stress-test fixture with a longer description to exercise admin detail layout.',
        '144 x 72 in',
        12500.00,
        'table-art',
        'White oak, ash, epoxy resin, steel frame',
        'portfolio',
        'Available',
        'Contemporary Geometric',
        NULL
    );

-- Images resolved by subquery on title (2, 3, and 4 images respectively)
INSERT INTO artwork_images (artwork_id, image_url)
VALUES

    -- Artwork 1: two images for cascade delete test
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 1'), '/images/test_images/test_table_1.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 1'), '/images/test_images/test_table_1_2.png'),

    -- Artwork 2: three images for gallery swap test
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2_3.png'),

    -- Artwork 3: four images for multi-image admin layout
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_3.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_4.png');
