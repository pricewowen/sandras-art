-- V3: User service schema (user_db only)
CREATE TABLE users (
    id                  BIGSERIAL PRIMARY KEY,
    user_username       VARCHAR(100) NOT NULL UNIQUE,
    user_firstname      VARCHAR(100) NOT NULL,
    user_lastname       VARCHAR(100) NOT NULL,
    user_email          VARCHAR(254) NOT NULL UNIQUE,
    user_password_hash  VARCHAR(255) NOT NULL,
    user_phone          VARCHAR(20) NOT NULL,
    address_line1       VARCHAR(255),
    address_line2       VARCHAR(255),
    city                VARCHAR(100),
    province            VARCHAR(100),
    postal_code         VARCHAR(20),
    country             VARCHAR(100) DEFAULT 'Canada';
    created_at          TIMESTAMP DEFAULT NOW(),
    updated_at          TIMESTAMP DEFAULT NOW()
);
