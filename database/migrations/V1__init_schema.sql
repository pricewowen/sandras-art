-- V1: Initial schema for Sandra's Art
-- Based on Jasmeen's ERD v0.1

CREATE TABLE IF NOT EXISTS admin (
    "adminId"           SERIAL PRIMARY KEY,
    "adminUsername"     VARCHAR(100) NOT NULL UNIQUE,
    "adminEmail"        VARCHAR(254) NOT NULL UNIQUE,
    "adminPasswordHash" VARCHAR(255) NOT NULL,
    "adminPhone"        VARCHAR(20)  NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    "userId"           SERIAL PRIMARY KEY,
    "userFirstName"    VARCHAR(100) NOT NULL,
    "userLastName"     VARCHAR(100) NOT NULL,
    "userEmail"        VARCHAR(254) NOT NULL UNIQUE,
    "userPasswordHash" VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS artworks (
    "artworkId"   SERIAL PRIMARY KEY,
    "title"       VARCHAR(150)    NOT NULL,
    "description" TEXT,
    "dimensions"  VARCHAR(100),
    "price"       NUMERIC(10,2)   NOT NULL,
    "category"    VARCHAR(100),
    "medium"      VARCHAR(100)    NOT NULL,
    "dateCreated" TIMESTAMP       DEFAULT now() NOT NULL,
    "dateUpdated" TIMESTAMP       DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS artwork_images (
    "imageId"     SERIAL PRIMARY KEY,
    "artworkId"   INTEGER         NOT NULL REFERENCES artworks("artworkId") ON DELETE CASCADE,
    "imageUrl"    VARCHAR(500)    NOT NULL,
    "dateCreated" TIMESTAMP       DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS commissions (
    "commissionId" SERIAL PRIMARY KEY,
    "customerId"   INTEGER         NOT NULL REFERENCES users("userId"),
    "description"  TEXT            NOT NULL,
    "medium"       VARCHAR(100)    NOT NULL,
    "dimensions"   VARCHAR(100),
    "budgetRange"  VARCHAR(50),
    "timeline"     VARCHAR(100),
    "status"       VARCHAR(20)     DEFAULT 'pending' NOT NULL,
    "dateCreated"  TIMESTAMP       DEFAULT now() NOT NULL,
    "dateUpdated"  TIMESTAMP       DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS commission_artwork (
    "commissionId" INTEGER NOT NULL REFERENCES commissions("commissionId") ON DELETE CASCADE,
    "artworkId"    INTEGER NOT NULL REFERENCES artworks("artworkId") ON DELETE CASCADE,
    PRIMARY KEY ("commissionId", "artworkId")
);

CREATE TABLE IF NOT EXISTS commission_images (
    "commissionImageId" SERIAL PRIMARY KEY,
    "commissionId"      INTEGER      NOT NULL REFERENCES commissions("commissionId") ON DELETE CASCADE,
    "imageUrl"          VARCHAR(500) NOT NULL,
    "dateCreated"       TIMESTAMP    DEFAULT now() NOT NULL
);
