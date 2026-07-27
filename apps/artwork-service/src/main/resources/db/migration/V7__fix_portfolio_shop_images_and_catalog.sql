-- V7: Fix portfolio vs shop image paths. Expand portfolio to full mock catalog (13 pieces).
-- Replaces legacy 3-piece portfolio seed. Corrects shop image URLs by title lookup.

-- Correct shop inventory images (must live under /images/shop/)
UPDATE artwork_images AS ai
SET image_url = v.image_url
FROM artworks AS a,
     (VALUES
       ('Amber Grove', '/images/shop/amber-grove-panel.png'),
       ('Cedar Spire', '/images/shop/cedar-spire-panel.png'),
       ('Maple Current', '/images/shop/maple-current-panel.png'),
       ('Walnut Stream', '/images/shop/walnut-stream-panel.png'),
       ('Birch Horizon', '/images/shop/birch-horizon-panel.png'),
       ('Oak Meridian', '/images/shop/oak-meridian-panel.png'),
       ('Riverside Console', '/images/shop/riverside-console-table.png'),
       ('Aspen Hearth', '/images/shop/aspen-hearth-table.png'),
       ('Moss Creek Panel', '/images/shop/moss-creek-panel.png'),
       ('Golden Ridge', '/images/shop/golden-ridge-panel.png')
     ) AS v(title, image_url)
WHERE ai.artwork_id = a.id
  AND a.listing_type = 'shop'
  AND a.title = v.title;

-- Remove old portfolio rows before inserting the expanded 13-piece catalog
DELETE FROM artworks WHERE listing_type = 'portfolio';

-- Full portfolio catalog (shop_status NULL for showcase-only pieces)
INSERT INTO artworks (title, description, dimensions, price, category, medium, listing_type, shop_status)
VALUES
  ('Boreal',
   'A vertical panel of tree-ring cross-sections arranged in an organic flow. Warm walnut and birch tones with subtle olive epoxy accents create depth across the surface.',
   '24 x 36 in', 2400.00, 'wall-art', 'Walnut, birch, epoxy', 'portfolio', NULL),
  ('Roots',
   'Horizontal composition inspired by root systems spreading outward. Each slice is hand-selected for grain character and placed to guide the eye across the piece.',
   '30 x 20 in', 1950.00, 'wall-art', 'Mixed hardwood, dark grout', 'portfolio', NULL),
  ('Rings',
   'A square study in concentric growth rings. Small and large tree cookies form an abstract circular pattern finished with a smooth satin coat.',
   '18 x 18 in', 1200.00, 'wall-art', 'Ash, maple, resin', 'portfolio', NULL),
  ('Lodge',
   'A live-edge dining table with a mosaic inlay of tree cookies set in dark epoxy. Built for everyday use with a durable finish that highlights natural wood variation.',
   '42 x 72 in', 4800.00, 'table', 'Live-edge walnut, epoxy inlay', 'portfolio', NULL),
  ('Canopy',
   'An upward branching composition of tree-ring slices that reads like light filtering through a forest canopy. Warm hardwood tones with careful spacing between each cookie.',
   '22 x 34 in', 2100.00, 'wall-art', 'Walnut, birch, maple', 'portfolio', NULL),
  ('Drift',
   'A horizontal panel with slices arranged in a gentle flowing drift. Contrasting ring sizes and grain direction create movement across the surface.',
   '36 x 24 in', 1850.00, 'wall-art', 'Mixed hardwood, dark grout', 'portfolio', NULL),
  ('Summit',
   'A square study built around ascending rings that suggest a mountain summit. Ash and oak slices with subtle resin accents between the growth lines.',
   '20 x 20 in', 1350.00, 'wall-art', 'Ash, oak, resin', 'portfolio', NULL),
  ('Ember',
   'Warm cherry and walnut slices arranged in a compact vertical composition with a soft resin fill between the growth rings.',
   '16 x 24 in', 1580.00, 'wall-art', 'Cherry, walnut, resin', 'portfolio', NULL),
  ('Fern',
   'A horizontal panel with light maple slices threading through darker walnut tones, finished with a satin coat.',
   '28 x 18 in', 1725.00, 'wall-art', 'Maple, birch, dark grout', 'portfolio', NULL),
  ('Harbor',
   'Slices drift across the panel in layered tones of ash and oak, with subtle epoxy accents catching the light.',
   '32 x 20 in', 1890.00, 'wall-art', 'Mixed hardwood, epoxy', 'portfolio', NULL),
  ('Ripple',
   'A vertical study with rings that ripple outward from a central focal slice, finished in warm natural tones.',
   '18 x 26 in', 1480.00, 'wall-art', 'Walnut, maple, resin', 'portfolio', NULL),
  ('Stonegate',
   'A square format piece with ascending ring sizes and a balanced mix of pale ash and deep oak slices.',
   '22 x 22 in', 1620.00, 'wall-art', 'Oak, ash, resin', 'portfolio', NULL),
  ('Mesa',
   'A compact dining table with a mosaic inlay of tree cookies set in dark epoxy — suited to smaller dining spaces.',
   '36 x 48 in', 3950.00, 'table', 'Walnut, epoxy inlay', 'portfolio', NULL);

-- Map each portfolio title to a static image (some titles reuse the same asset)
INSERT INTO artwork_images (artwork_id, image_url)
SELECT a.id, v.image_url
FROM artworks AS a
JOIN (VALUES
  ('Boreal', '/images/portfolio/boreal-wall-panel.png'),
  ('Roots', '/images/portfolio/roots-wall-panel.png'),
  ('Rings', '/images/portfolio/rings-wall-panel.png'),
  ('Lodge', '/images/portfolio/lodge-dining-table.png'),
  ('Canopy', '/images/portfolio/canopy-wall-panel.png'),
  ('Drift', '/images/portfolio/drift-wall-panel.png'),
  ('Summit', '/images/portfolio/summit-wall-panel.png'),
  ('Ember', '/images/portfolio/rings-wall-panel.png'),
  ('Fern', '/images/portfolio/roots-wall-panel.png'),
  ('Harbor', '/images/portfolio/drift-wall-panel.png'),
  ('Ripple', '/images/portfolio/canopy-wall-panel.png'),
  ('Stonegate', '/images/portfolio/summit-wall-panel.png'),
  ('Mesa', '/images/portfolio/lodge-dining-table.png')
) AS v(title, image_url) ON a.title = v.title
WHERE a.listing_type = 'portfolio';
