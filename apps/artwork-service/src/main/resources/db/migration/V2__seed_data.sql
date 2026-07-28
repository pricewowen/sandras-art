-- V2: Seed sample artwork data for local development.
-- Three portfolio-style pieces with Azure blob image placeholders.

-- Sample catalog rows (ids 1-3 assigned by BIGSERIAL)
INSERT INTO artworks (title, description, dimensions, price, category, medium)
VALUES
  ('Forest at Dusk',
   'A handcrafted wood mosaic wall panel inspired by the Alberta foothills at sunset.',
   '8ft x 4ft', 2500.00, 'wall-art', 'Oak / Walnut'),
  ('River Table No. 3',
   'A functional dining table featuring a live-edge maple slab inlaid with a mosaic river.',
   '72in x 36in', 3800.00, 'table', 'Maple / Mixed Woods'),
  ('Mountain Range Commission',
   NULL,
   NULL, 3200.00, 'commissions', 'Cedar / Birch');

-- Gallery images linked by seed artwork_id (1 = Forest at Dusk, etc.)
INSERT INTO artwork_images (artwork_id, image_url)
VALUES
  (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-main.jpg'),
  (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-detail.jpg'),
  (2, 'https://sandrasartdev.blob.core.windows.net/artworks/river-table-no3-main.jpg'),
  (3, 'https://sandrasartdev.blob.core.windows.net/artworks/mountain-range-commission-main.jpg');
