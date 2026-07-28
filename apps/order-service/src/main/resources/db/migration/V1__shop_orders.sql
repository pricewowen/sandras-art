-- V1: Initial shop_orders schema for order_db only.
-- Captures purchases of catalog pieces after payment. Not commission requests.
-- artwork_id is a soft reference to artwork-service (no cross-DB foreign key).

CREATE TABLE IF NOT EXISTS shop_orders (
    id                  BIGSERIAL PRIMARY KEY,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    phone               VARCHAR(20),
    city                VARCHAR(100),
    shipping_address    TEXT,
    -- Soft-ref to catalog piece in artwork_db. Used later for webhook idempotency.
    artwork_id          BIGINT        NOT NULL,
    -- Title snapshot at purchase time so inbox stays readable if catalog changes.
    artwork_title       VARCHAR(200)  NOT NULL,
    total_amount        NUMERIC(10, 2) NOT NULL,
    -- Early lifecycle labels. Later migrations remap to Calgary pickup/drop-off wording.
    status              VARCHAR(20)   NOT NULL DEFAULT 'New'
        CHECK (status IN ('New', 'Processing', 'Shipped', 'Completed', 'Cancelled')),
    date_created        TIMESTAMP     NOT NULL DEFAULT now(),
    date_updated        TIMESTAMP     NOT NULL DEFAULT now()
);

-- Filter admin inbox by workflow status.
CREATE INDEX IF NOT EXISTS idx_shop_orders_status ON shop_orders (status);
-- Newest orders first for admin list queries.
CREATE INDEX IF NOT EXISTS idx_shop_orders_date_created ON shop_orders (date_created DESC);
