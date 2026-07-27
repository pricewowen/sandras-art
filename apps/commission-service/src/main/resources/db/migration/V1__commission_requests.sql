-- V1: Initial commission service schema (commission_db only).
-- Stores inbound custom piece requests from the public commission form.
-- Later migrations add offer payment, guest access tokens, and staff claims.

CREATE TABLE IF NOT EXISTS commission_requests (
    id                  BIGSERIAL PRIMARY KEY,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    phone               VARCHAR(20)   NOT NULL,
    city                VARCHAR(100)  NOT NULL,
    piece_type          VARCHAR(100)  NOT NULL,
    dimensions          VARCHAR(100),
    color_preferences   TEXT,
    style_preferences   TEXT,
    timeline            VARCHAR(100)  NOT NULL,
    budget_range        VARCHAR(50),
    description         TEXT          NOT NULL,
    status              VARCHAR(20)   DEFAULT 'pending' NOT NULL,
    date_created        TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated        TIMESTAMP     DEFAULT now() NOT NULL
);
