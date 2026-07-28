-- V9: Expand shop and portfolio catalogs for local and demo environments.
-- Images reuse the same Azure Blob placeholders as V8.
-- Adds 15 shop pieces and 15 portfolio pieces with staggered date_created values.

INSERT INTO artworks (
  title,
  description,
  dimensions,
  price,
  category,
  medium,
  listing_type,
  shop_status,
  date_created
)
VALUES
  -- Shop (15)
  (
    'Pine Cascade',
    'Tall cascade of pine and ash cookies stepping down the panel with cool epoxy seams.',
    '20 x 32 in',
    2120.00,
    'wall-art',
    'Pine, ash, epoxy',
    'shop',
    'available',
    '2025-11-02 10:00:00'
  ),
  (
    'Riverstone Panel',
    'Rounded ring mosaic that reads like creek stones, with muted blue-gray resin fill.',
    '28 x 22 in',
    2460.00,
    'wall-art',
    'Mixed hardwood, tinted epoxy',
    'shop',
    'available',
    '2025-11-08 11:30:00'
  ),
  (
    'Copper Grove',
    'Warm cherry and walnut slices with copper-toned epoxy lines catching side light.',
    '24 x 30 in',
    2680.00,
    'wall-art',
    'Cherry, walnut, copper epoxy',
    'shop',
    'available',
    '2025-11-14 09:15:00'
  ),
  (
    'Lichen Trail',
    'Pale birch rings threaded through darker oak with soft olive grout accents.',
    '32 x 18 in',
    2240.00,
    'wall-art',
    'Birch, oak, tinted grout',
    'shop',
    'available',
    '2025-11-20 14:00:00'
  ),
  (
    'Smoke Ridge',
    'Diagonal ridge of charcoal-stained ash and natural maple across a deep field.',
    '26 x 24 in',
    2510.00,
    'wall-art',
    'Ash, maple, dark epoxy',
    'shop',
    'sold',
    '2025-11-26 16:45:00'
  ),
  (
    'Solstice Square',
    'Concentrated square study with a bright maple center and darker perimeter rings.',
    '18 x 18 in',
    1590.00,
    'wall-art',
    'Maple, walnut, resin',
    'shop',
    'available',
    '2025-12-02 10:20:00'
  ),
  (
    'Timberline Desk',
    'Compact writing desk with a mosaic river inlay and solid hardwood legs.',
    '48 x 24 in',
    4120.00,
    'table',
    'Walnut, maple, epoxy inlay',
    'shop',
    'available',
    '2025-12-08 13:10:00'
  ),
  (
    'Hearthside Side Table',
    'Round side table with radial cookies and a satin oil finish for daily use.',
    '22 x 22 in',
    2750.00,
    'table',
    'Cherry, birch, epoxy',
    'shop',
    'available',
    '2025-12-14 15:30:00'
  ),
  (
    'North Bend Console',
    'Long console with a gentle bend of mixed rings set in black epoxy.',
    '54 x 16 in',
    3880.00,
    'table',
    'Mixed hardwood, black epoxy',
    'shop',
    'available',
    '2025-12-20 09:00:00'
  ),
  (
    'Aurora Narrow',
    'Slim vertical panel for hallways — pale ash rising through deep walnut.',
    '14 x 40 in',
    1890.00,
    'wall-art',
    'Ash, walnut, resin',
    'shop',
    'available',
    '2026-01-05 11:00:00'
  ),
  (
    'Creekbed Mosaic',
    'Irregular cookies and tinted fill that suggest a dried summer creekbed.',
    '30 x 24 in',
    2390.00,
    'wall-art',
    'Mixed hardwood, tinted grout',
    'shop',
    'sold',
    '2026-01-12 12:40:00'
  ),
  (
    'Candlelight Panel',
    'Warm honey maple rings with soft amber resin for intimate lighting.',
    '20 x 28 in',
    2180.00,
    'wall-art',
    'Maple, amber epoxy',
    'shop',
    'available',
    '2026-01-18 10:15:00'
  ),
  (
    'Prairie Window',
    'Wide landscape panel with horizontal grain flow and sparse spacing.',
    '40 x 16 in',
    2620.00,
    'wall-art',
    'Cedar, birch, dark grout',
    'shop',
    'available',
    '2026-01-24 14:20:00'
  ),
  (
    'Granite Fork Table',
    'Dining-height table with twin epoxy forks stabilizing naturally cracked slabs.',
    '60 x 36 in',
    4550.00,
    'table',
    'Live-edge walnut, clear epoxy',
    'shop',
    'available',
    '2026-02-01 09:45:00'
  ),
  (
    'Evening Grove',
    'Dusk palette of walnut and stained ash arranged in a quiet vertical grove.',
    '22 x 34 in',
    2480.00,
    'wall-art',
    'Walnut, ash, dark epoxy',
    'shop',
    'available',
    '2026-02-08 16:00:00'
  ),

  -- Portfolio (15)
  (
    'Tundra',
    'Cool ash and pale maple rings spaced loosely like tundra scrub on open ground.',
    '30 x 22 in',
    2050.00,
    'wall-art',
    'Ash, maple, light grout',
    'portfolio',
    NULL,
    '2023-03-12 10:00:00'
  ),
  (
    'Watershed',
    'A branching epoxy river that gathers tree cookies into one flowing composition.',
    '36 x 28 in',
    2780.00,
    'wall-art',
    'Walnut, birch, blue epoxy',
    'portfolio',
    NULL,
    '2023-05-20 11:00:00'
  ),
  (
    'Ladder',
    'Ascending cookie sizes climb a tall panel like rungs through forest layers.',
    '16 x 42 in',
    1920.00,
    'wall-art',
    'Oak, ash, resin',
    'portfolio',
    NULL,
    '2023-07-08 09:30:00'
  ),
  (
    'Threshold',
    'Entry-scaled square with balanced pale and dark rings around a calm center.',
    '24 x 24 in',
    1680.00,
    'wall-art',
    'Maple, walnut, resin',
    'portfolio',
    NULL,
    '2023-09-15 14:00:00'
  ),
  (
    'Meadow',
    'Soft mixed hardwoods with open spacing and a light satin finish.',
    '34 x 20 in',
    1810.00,
    'wall-art',
    'Birch, cherry, light grout',
    'portfolio',
    NULL,
    '2023-11-02 13:15:00'
  ),
  (
    'Forge',
    'Dense cherry and walnut composition with charcoal epoxy seams.',
    '20 x 30 in',
    2260.00,
    'wall-art',
    'Cherry, walnut, dark epoxy',
    'portfolio',
    NULL,
    '2024-01-18 10:45:00'
  ),
  (
    'Atlas Dining Table',
    'Large dining table with a sprawling mosaic atlas of mixed cookies in dark epoxy.',
    '84 x 40 in',
    6200.00,
    'table',
    'Live-edge walnut, epoxy inlay',
    'portfolio',
    NULL,
    '2024-03-22 12:00:00'
  ),
  (
    'Coastal Console',
    'Low console with weathering-inspired oak and clear resin voids.',
    '52 x 14 in',
    3400.00,
    'table',
    'Oak, clear epoxy',
    'portfolio',
    NULL,
    '2024-05-10 15:30:00'
  ),
  (
    'Lantern',
    'Compact vertical panel designed to glow beside warm interior light.',
    '14 x 28 in',
    1420.00,
    'wall-art',
    'Maple, amber resin',
    'portfolio',
    NULL,
    '2024-07-04 11:20:00'
  ),
  (
    'Spiral Study',
    'Tight spiral of ring sizes around a single focal cookie.',
    '18 x 18 in',
    1280.00,
    'wall-art',
    'Ash, maple, resin',
    'portfolio',
    NULL,
    '2024-08-19 09:10:00'
  ),
  (
    'Ridgewalk',
    'Long diagonal climb of cookies suggesting a high ridge path.',
    '38 x 16 in',
    2140.00,
    'wall-art',
    'Cedar, walnut, dark grout',
    'portfolio',
    NULL,
    '2024-10-05 16:40:00'
  ),
  (
    'Stillwater',
    'Quiet horizontal drift of pale rings across a deep walnut field.',
    '32 x 18 in',
    1980.00,
    'wall-art',
    'Birch, walnut, epoxy',
    'portfolio',
    NULL,
    '2024-11-21 10:00:00'
  ),
  (
    'Hearth Bench',
    'Bench seat with small mosaic inserts set flush for everyday wear.',
    '48 x 14 in',
    2850.00,
    'table',
    'Oak, cherry, epoxy inserts',
    'portfolio',
    NULL,
    '2025-01-14 13:00:00'
  ),
  (
    'Cascade Commission',
    'Custom-scale cascading panel built for a tall stairwell wall.',
    '28 x 48 in',
    3600.00,
    'wall-art',
    'Mixed hardwood, tinted epoxy',
    'portfolio',
    NULL,
    '2025-03-09 14:30:00'
  ),
  (
    'Orbit Side Table',
    'Round side table with orbital rings circling a deep center cookie.',
    '24 x 24 in',
    3100.00,
    'table',
    'Walnut, maple, epoxy',
    'portfolio',
    NULL,
    '2025-05-27 11:45:00'
  );

-- Link each new catalog row to its placeholder blob by title match
INSERT INTO artwork_images (artwork_id, image_url)
SELECT a.id, v.image_url
FROM artworks AS a
JOIN (
  VALUES
    ('Pine Cascade', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Riverstone Panel', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Copper Grove', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Lichen Trail', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Smoke Ridge', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Solstice Square', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Timberline Desk', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Hearthside Side Table', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('North Bend Console', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Aurora Narrow', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Creekbed Mosaic', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Candlelight Panel', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Prairie Window', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Granite Fork Table', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Evening Grove', 'https://sandraartdevstorage.blob.core.windows.net/artworks/shop.png'),
    ('Tundra', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Watershed', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Ladder', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Threshold', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Meadow', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Forge', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Atlas Dining Table', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Coastal Console', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Lantern', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Spiral Study', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Ridgewalk', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Stillwater', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Hearth Bench', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Cascade Commission', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png'),
    ('Orbit Side Table', 'https://sandraartdevstorage.blob.core.windows.net/artworks/portfolio.png')
) AS v(title, image_url) ON a.title = v.title
WHERE a.listing_type IN ('shop', 'portfolio');
