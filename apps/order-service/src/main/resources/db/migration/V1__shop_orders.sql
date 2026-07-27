-- V1: Initial shop order schema (order_db only).
-- Captures purchases of catalog pieces. Not commission requests.

CREATE TABLE IF NOT EXISTS shop_orders (
    id                  BIGSERIAL PRIMARY KEY,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    phone               VARCHAR(20),
    city                VARCHAR(100),
    shipping_address    TEXT,
    artwork_id          BIGINT        NOT NULL,
    artwork_title       VARCHAR(200)  NOT NULL,
    total_amount        NUMERIC(10, 2) NOT NULL,
    status              VARCHAR(20)   NOT NULL DEFAULT 'New'
        CHECK (status IN ('New', 'Processing', 'Shipped', 'Completed', 'Cancelled')),
    date_created        TIMESTAMP     NOT NULL DEFAULT now(),
    date_updated        TIMESTAMP     NOT NULL DEFAULT now()
);

-- Filter orders by workflow status
CREATE INDEX IF NOT EXISTS idx_shop_orders_status ON shop_orders (status);
-- Recent orders first in admin list
CREATE INDEX IF NOT EXISTS idx_shop_orders_date_created ON shop_orders (date_created DESC);
