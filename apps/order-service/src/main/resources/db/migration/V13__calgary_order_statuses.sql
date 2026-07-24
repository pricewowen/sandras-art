-- Calgary-native order statuses (pickup / drop-off wording).
UPDATE shop_orders SET status = 'Pending' WHERE LOWER(TRIM(status)) IN ('new', 'pending');
UPDATE shop_orders SET status = 'Preparing' WHERE LOWER(TRIM(status)) = 'processing';
UPDATE shop_orders SET status = 'Ready' WHERE LOWER(TRIM(status)) = 'shipped';
UPDATE shop_orders SET status = 'Completed' WHERE LOWER(TRIM(status)) IN ('delivered', 'completed');
UPDATE shop_orders SET status = 'Cancelled' WHERE LOWER(TRIM(status)) IN ('cancelled', 'canceled');
