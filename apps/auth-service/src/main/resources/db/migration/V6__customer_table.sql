-- V6: Create customer table for public registration and CUSTOMER role JWT
CREATE TABLE IF NOT EXISTS customer (
    id                  BIGSERIAL PRIMARY KEY,
    first_name          VARCHAR(100) NOT NULL,
    last_name           VARCHAR(100) NOT NULL,
    email               VARCHAR(254) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    enabled             BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP DEFAULT NOW(),
    updated_at          TIMESTAMP DEFAULT NOW()
);

-- Index on email for fast login lookup
CREATE INDEX IF NOT EXISTS idx_customer_email ON customer (email);
