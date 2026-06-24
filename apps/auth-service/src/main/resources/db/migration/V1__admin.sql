-- V1: Auth service schema (auth_db only)

CREATE TABLE IF NOT EXISTS admin (
    id                  BIGSERIAL PRIMARY KEY,
    admin_username      VARCHAR(100) NOT NULL UNIQUE,
    admin_email         VARCHAR(254) NOT NULL UNIQUE,
    admin_password_hash VARCHAR(255) NOT NULL,
    admin_phone         VARCHAR(20)  NOT NULL,
    created_at          TIMESTAMP DEFAULT NOW(),
    updated_at          TIMESTAMP DEFAULT NOW()
);

