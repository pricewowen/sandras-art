-- V1: Initial auth service schema (auth_db only).
-- Admin table for back-office login credentials and JWT issuance.
-- Customer accounts arrive later in V6.

CREATE TABLE IF NOT EXISTS admin (
    id                  BIGSERIAL PRIMARY KEY,
    admin_username      VARCHAR(100) NOT NULL UNIQUE,
    admin_email         VARCHAR(254) NOT NULL UNIQUE,
    admin_password_hash VARCHAR(255) NOT NULL,
    admin_phone         VARCHAR(20)  NOT NULL
);
