-- V3: User customer service schema (user_db only)
CREATE TABLE customers (
    id                  BIGSERIAL PRIMARY KEY,
    customer_username   VARCHAR(100) NOT NULL UNIQUE,
    customer_firstname  VARCHAR(100) NOT NULL,
    customer_lastname   VARCHAR(100) NOT NULL,
    customer_email      VARCHAR(254) NOT NULL UNIQUE,
    customer_password_hash VARCHAR(255) NOT NULL,
    customer_phone      VARCHAR(20) NOT NULL,
    address_line1       VARCHAR(255),
    address_line2       VARCHAR(255),
    city                VARCHAR(100),
    province            VARCHAR(100),
    postal_code         VARCHAR(20),
    country             VARCHAR(100) DEFAULT 'Canada';
    created_at          TIMESTAMP DEFAULT NOW(),
    updated_at          TIMESTAMP DEFAULT NOW()
);
