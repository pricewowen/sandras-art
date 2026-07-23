-- V19: Remove ADMIN TEST fixtures from V18 (dev/admin CRUD seed data).
-- Images cascade via artwork_images.artwork_id ON DELETE CASCADE.
-- Title list includes quoted variants in case V17 ran before removal.

DELETE FROM artworks
WHERE title IN (
    'ADMIN TEST 1',
    'ADMIN TEST 2',
    'ADMIN TEST 3',
    '"ADMIN TEST 1"',
    '"ADMIN TEST 2"',
    '"ADMIN TEST 3"'
);
