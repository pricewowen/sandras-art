-- V18: Admin Test Fixtures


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
        'A stress-test item containing an exceptionally long description string, complex' ||
        ' materials array listings, and max dimensions to ensure the frontend canvas layout does not ' ||
        'clip or break layout alignment formatting boundaries.',
        '144 x 72 x 12 in (Custom Extra Large Dimensional Scale Panel)',
        12500.00,
        'table-art',
        'Quarter-sawn White Oak, Reclaimed Mountain Ash, Tinted Translucent Polyurethane ' ||
                'Epoxy Resin, Matte Industrial Steel Framing Components',
        'portfolio',
        'Available',
        'Contemporary Geometric Mosaic',
        NULL
    );

INSERT INTO artwork_images (artwork_id, image_url)
VALUES

    -- Artwork 1

    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 1'), '/images/test_images/test_table_1.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 1'), '/images/test_images/test_table_1_2.png'),

    -- Artwork 2

    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 2'), '/images/test_images/test_table_2_3.png'),

    -- Artwork 3
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_2.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_3.png'),
    ((SELECT id FROM artworks WHERE title = 'ADMIN TEST 3'), '/images/test_images/test_table_3_4.png');