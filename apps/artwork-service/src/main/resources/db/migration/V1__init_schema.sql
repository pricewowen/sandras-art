-- V1: Initial schema for Sandra's Art
-- Column names use snake_case to match Hibernate default naming strategy
-- Sole Flyway location: edit here only (see database/README.md)

CREATE TABLE IF NOT EXISTS admin (
    id                  BIGSERIAL PRIMARY KEY,
    admin_username      VARCHAR(100) NOT NULL UNIQUE,
    admin_email         VARCHAR(254) NOT NULL UNIQUE,
    admin_password_hash VARCHAR(255) NOT NULL,
    admin_phone         VARCHAR(20)  NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id                 BIGSERIAL PRIMARY KEY,
    user_first_name    VARCHAR(100) NOT NULL,
    user_last_name     VARCHAR(100) NOT NULL,
    user_email         VARCHAR(254) NOT NULL UNIQUE,
    user_password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS artworks (
    id           BIGSERIAL PRIMARY KEY,
    title        VARCHAR(150)  NOT NULL,
    description  TEXT,
    dimensions   VARCHAR(100),
    price        NUMERIC(10,2) NOT NULL,
    category     VARCHAR(100),
    medium       VARCHAR(100)  NOT NULL,
    date_created TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated TIMESTAMP     DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS artwork_images (
    id           BIGSERIAL PRIMARY KEY,
    artwork_id   BIGINT       NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
    image_url    VARCHAR(500)  NOT NULL,
    date_created TIMESTAMP     DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS commissions (
    id            BIGSERIAL PRIMARY KEY,
    customer_id   BIGINT       NOT NULL REFERENCES users(id),
    description   TEXT          NOT NULL,
    medium        VARCHAR(100)  NOT NULL,
    dimensions    VARCHAR(100),
    budget_range  VARCHAR(50),
    timeline      VARCHAR(100),
    status        VARCHAR(20)   DEFAULT 'pending' NOT NULL,
    date_created  TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated  TIMESTAMP     DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS commission_artwork (
    commission_id BIGINT NOT NULL REFERENCES commissions(id) ON DELETE CASCADE,
    artwork_id    BIGINT NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
    PRIMARY KEY (commission_id, artwork_id)
);

CREATE TABLE IF NOT EXISTS commission_images (
    id            BIGSERIAL PRIMARY KEY,
    commission_id BIGINT      NOT NULL REFERENCES commissions(id) ON DELETE CASCADE,
    image_url     VARCHAR(500) NOT NULL,
    date_created  TIMESTAMP    DEFAULT now() NOT NULL
);
