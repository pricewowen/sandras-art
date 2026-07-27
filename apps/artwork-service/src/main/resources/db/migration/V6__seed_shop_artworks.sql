-- V6: Seed shop-only inventory (disjoint from portfolio showcase pieces).
-- Ten purchasable listings with local static image paths under /images/shop/.

-- Shop catalog rows (ids 4-13 after V2/V7 portfolio seeds)
INSERT INTO artworks (title, description, dimensions, price, category, medium, listing_type, shop_status)
VALUES
  ('Amber Grove',
   'Vertical wall panel with honey-toned tree rings flowing upward in warm amber and walnut tones.',
   '24 x 36 in', 2280.00, 'wall-art', 'Walnut, maple, epoxy', 'shop', 'available'),
  ('Cedar Spire',
   'Tall narrow panel with ascending ring sizes suggesting a forest spire, cedar and ash contrast.',
   '18 x 30 in', 1980.00, 'wall-art', 'Cedar, ash, dark grout', 'shop', 'available'),
  ('Maple Current',
   'Horizontal composition with pale maple slices drifting left to right like a slow river current.',
   '30 x 20 in', 2150.00, 'wall-art', 'Maple, birch, resin accents', 'shop', 'available'),
  ('Walnut Stream',
   'Deep walnut slices arranged in a gentle S-curve with subtle olive epoxy between the growth lines.',
   '22 x 28 in', 2420.00, 'wall-art', 'Walnut, olive epoxy', 'shop', 'available'),
  ('Birch Horizon',
   'Wide landscape-format panel with light birch rings across a dark walnut horizon line.',
   '36 x 18 in', 2340.00, 'wall-art', 'Birch, walnut, mixed hardwood', 'shop', 'available'),
  ('Oak Meridian',
   'Square study in concentric oak rings with a strong central focal slice and satin finish.',
   '20 x 20 in', 1680.00, 'wall-art', 'Oak, ash, resin', 'shop', 'available'),
  ('Riverside Console',
   'Console table with mosaic tree-cookie river inlay in dark epoxy along a live-edge slab.',
   '48 x 18 in', 3650.00, 'table', 'Maple, walnut, epoxy inlay', 'shop', 'available'),
  ('Aspen Hearth',
   'Compact round side table with radial tree-ring mosaic top and sturdy hardwood base.',
   '24 x 24 in', 2890.00, 'table', 'Aspen, cherry, epoxy', 'shop', 'available'),
  ('Moss Creek Panel',
   'Organic panel with varied ring sizes and muted green-gray grout suggesting creek stone.',
   '26 x 22 in', 2090.00, 'wall-art', 'Mixed hardwood, tinted grout', 'shop', 'sold'),
  ('Golden Ridge',
   'Diagonal ridge of golden birch and cherry slices across a walnut field, high contrast.',
   '28 x 24 in', 2550.00, 'wall-art', 'Cherry, birch, walnut', 'shop', 'available');

-- One primary image per shop piece (artwork_id 4-13 from insert order above)
INSERT INTO artwork_images (artwork_id, image_url)
VALUES
  (4, '/images/shop/amber-grove-panel.png'),
  (5, '/images/shop/cedar-spire-panel.png'),
  (6, '/images/shop/maple-current-panel.png'),
  (7, '/images/shop/walnut-stream-panel.png'),
  (8, '/images/shop/birch-horizon-panel.png'),
  (9, '/images/shop/oak-meridian-panel.png'),
  (10, '/images/shop/riverside-console-table.png'),
  (11, '/images/shop/aspen-hearth-table.png'),
  (12, '/images/shop/moss-creek-panel.png'),
  (13, '/images/shop/golden-ridge-panel.png');
