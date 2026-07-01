-- V1: Commission service schema (commission_db only)

CREATE TABLE commission_requests (
    id                  BIGSERIAL PRIMARY KEY,
    first_name          VARCHAR(100)  NOT NULL,
    last_name           VARCHAR(100)  NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    phone               VARCHAR(20)   NOT NULL,
    city                VARCHAR(100)  NOT NULL,
    piece_type          VARCHAR(100)  NOT NULL,
    dimensions          VARCHAR(100),
    height              NUMERIC(10,2),         
    width               NUMERIC(10,2),         
    length              NUMERIC(10,2),  
    color_preferences   TEXT,
    style_preferences   TEXT,
    timeline            VARCHAR(100)  NOT NULL,
    start_date          DATE,                 
    end_date            DATE, 
    budget_range        VARCHAR(50),
    description         TEXT          NOT NULL,
    additional_notes    TEXT,
    status              VARCHAR(20)   DEFAULT 'pending' NOT NULL,
    date_created        TIMESTAMP     DEFAULT now() NOT NULL,
    date_updated        TIMESTAMP     DEFAULT now() NOT NULL
);

CREATE TABLE commission_image (
    commission_image_id SERIAL PRIMARY KEY,
    commission_id       INTEGER       NOT NULL REFERENCES commission_requests(id) ON DELETE CASCADE,
    image_url           TEXT          NOT NULL,
    date_created        TIMESTAMP   DEFAULT NOW() NOT NULL
);

CREATE TABLE commission_artwork (
    commission_artwork_id SERIAL PRIMARY KEY,
    commission_id       INTEGER       NOT NULL REFERENCES commission_requests(id) ON DELETE CASCADE,
    artwork_id          INTEGER       NOT NULL
);

CREATE TABLE testimonial (
    testimonial_id SERIAL PRIMARY KEY,
    testimonial_type testimonial_type NOT NULL,

    commission_id INTEGER REFERENCES commission_requests(id),
    artwork_id    INTEGER,

    user_id       INTEGER NOT NULL,
    rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT NOT NULL,

    date_created  TIMESTAMP DEFAULT NOW() NOT NULL,
    date_updated  TIMESTAMP DEFAULT NOW() NOT NULL,

    CHECK (
        (testimonial_type = 'COMMISSION' AND commission_id IS NOT NULL AND artwork_id IS NULL)
        OR
        (testimonial_type = 'ARTWORK' AND artwork_id IS NOT NULL AND commission_id IS NULL)
    )
);
