-- V1: Initial schema for Sandra's Art

CREATE TABLE IF NOT EXISTS artworks (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    category    VARCHAR(50)  NOT NULL CHECK (category IN ('mural', 'desktop', 'commission')),
    description TEXT,
    image_url   TEXT,
    dimensions  VARCHAR(100),
    medium      VARCHAR(100),
    year        SMALLINT,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS commissions (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    phone           VARCHAR(50),
    commission_type VARCHAR(50) CHECK (commission_type IN ('mural', 'desktop', 'other')),
    dimensions      VARCHAR(100),
    style_notes     TEXT,
    timeline        DATE,
    budget          NUMERIC(10,2),
    status          VARCHAR(50) DEFAULT 'received' CHECK (status IN ('received', 'in_progress', 'completed')),
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
    id           BIGSERIAL PRIMARY KEY,
    email        VARCHAR(255) NOT NULL UNIQUE,
    password     VARCHAR(255) NOT NULL,
    created_at   TIMESTAMP DEFAULT NOW()
);
