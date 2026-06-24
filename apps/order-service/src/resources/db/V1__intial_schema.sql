
-- ORDER SERVICE - INITIAL SCHEMA (PostgreSQL)

-- ENUM for item types
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_item_type') THEN
        CREATE TYPE order_item_type AS ENUM (
            'ARTWORK',
            'COMMISSION_DEPOSIT',
            'COMMISSION_FINAL'
        );
    END IF;
END$$;


-- CART
CREATE TABLE cart (
    cart_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    date_created TIMESTAMP DEFAULT NOW(),
    date_updated TIMESTAMP DEFAULT NOW()
);


-- CART ITEMS
CREATE TABLE cart_item (
    cart_item_id SERIAL PRIMARY KEY,
    cart_id INTEGER NOT NULL REFERENCES cart(cart_id) ON DELETE CASCADE,
    item_type order_item_type NOT NULL,

    -- Artwork purchase
    artwork_id INTEGER,

    -- Commission deposit or final payment
    commission_id INTEGER,

    quantity INTEGER NOT NULL DEFAULT 1,
    price_at_time DECIMAL(10,2) NOT NULL,

    date_created TIMESTAMP DEFAULT NOW(),

    CHECK (
        (item_type = 'ARTWORK' AND artwork_id IS NOT NULL AND commission_id IS NULL)
        OR
        (item_type IN ('COMMISSION_DEPOSIT', 'COMMISSION_FINAL') AND commission_id IS NOT NULL AND artwork_id IS NULL)
    )
);


-- ORDERS

CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',

    -- Shipping address snapshot
    shipping_address_line1 VARCHAR(255),
    shipping_address_line2 VARCHAR(255),
    shipping_city VARCHAR(100),
    shipping_province VARCHAR(100),
    shipping_postal_code VARCHAR(20),
    shipping_country VARCHAR(100) DEFAULT 'Canada',

    date_created TIMESTAMP DEFAULT NOW(),
    date_updated TIMESTAMP DEFAULT NOW()
);

-- ORDER ITEMS
CREATE TABLE order_item (
    order_item_id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    item_type order_item_type NOT NULL,

    artwork_id INTEGER,
    commission_id INTEGER,

    quantity INTEGER NOT NULL DEFAULT 1,
    price_at_time DECIMAL(10,2) NOT NULL,

    CHECK (
        (item_type = 'ARTWORK' AND artwork_id IS NOT NULL AND commission_id IS NULL)
        OR
        (item_type IN ('COMMISSION_DEPOSIT', 'COMMISSION_FINAL') AND commission_id IS NOT NULL AND artwork_id IS NULL)
    )
);
