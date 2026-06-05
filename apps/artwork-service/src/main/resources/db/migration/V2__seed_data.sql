-- V2: Seed sample data for local development
-- Sole Flyway location (see database/README.md)

INSERT INTO admin (admin_username, admin_email, admin_password_hash, admin_phone)
VALUES ('sandra', 'admin@sandrasart.ca', '$2a$10$placeholder_hashed_password', '+1 403 555 0199')
ON CONFLICT (admin_email) DO NOTHING;

INSERT INTO users (user_first_name, user_last_name, user_email, user_password_hash)
VALUES ('Jane', 'Smith', 'jane@example.com', '$2a$10$placeholder_hashed_password')
ON CONFLICT (user_email) DO NOTHING;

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

INSERT INTO artwork_images (artwork_id, image_url)
VALUES
  (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-main.jpg'),
  (1, 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-detail.jpg'),
  (2, 'https://sandrasartdev.blob.core.windows.net/artworks/river-table-no3-main.jpg'),
  (3, 'https://sandrasartdev.blob.core.windows.net/artworks/mountain-range-commission-main.jpg');

INSERT INTO commissions (customer_id, description, medium, dimensions, budget_range, timeline, status)
VALUES (1, 'A nature-themed wall panel for my living room, inspired by the Canadian Rockies.',
        'Acrylic / Cedar', '6ft x 3ft', '$1,000 - $2,500', '3 months', 'pending');
