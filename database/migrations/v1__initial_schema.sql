
-- Schema v0.1 for Sandra's Art
--  artworks, artwork_images, commissions, users, admins

-- Admin
CREATE TABLE admin (
    adminId SERIAL PRIMARY KEY,
    adminUsername VARCHAR(100) NOT NULL UNIQUE,
    adminEmail VARCHAR(254) NOT NULL UNIQUE,
    adminPasswordHash VARCHAR(255) NOT NULL,
    adminPhone VARCHAR(20) NOT NULL
);

-- User (Customers)
CREATE TABLE users (
    userId SERIAL PRIMARY KEY,
    userFirstName VARCHAR(100) NOT NULL,
    userLastName VARCHAR(100) NOT NULL,
    userEmail VARCHAR(254) NOT NULL UNIQUE,
    userPasswordHash VARCHAR(255) NOT NULL
);

-- Artwork
CREATE TABLE artwork (
    artworkId SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    dimensions VARCHAR(100),
    price NUMERIC(10,2) NOT NULL,
    category VARCHAR(100),
    medium VARCHAR(100) NOT NULL,
    dateCreated TIMESTAMP NOT NULL DEFAULT NOW(),
    dateUpdated TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Artwork Images
CREATE TABLE artwork_image (
    imageId SERIAL PRIMARY KEY,
    artworkId INTEGER NOT NULL REFERENCES artwork(artworkId) ON DELETE CASCADE,
    imageUrl VARCHAR(500) NOT NULL,
    dateCreated TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Commission
CREATE TABLE commission (
    commissionId SERIAL PRIMARY KEY,
    customerId INTEGER NOT NULL REFERENCES users(userId),
    description TEXT NOT NULL,
    medium VARCHAR(100) NOT NULL,
    dimensions VARCHAR(100),
    budgetRange VARCHAR(50),
    timeline VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    dateCreated TIMESTAMP NOT NULL DEFAULT NOW(),
    dateUpdated TIMESTAMP NOT NULL DEFAULT NOW()
);

-- CommissionArtwork
CREATE TABLE commission_artwork (
    commissionId INTEGER NOT NULL REFERENCES commission(commissionId) ON DELETE CASCADE,
    artworkId INTEGER NOT NULL REFERENCES artwork(artworkId) ON DELETE CASCADE,
    PRIMARY KEY (commissionId, artworkId)
);

-- Commission Images
CREATE TABLE commission_image (
    commissionImageId SERIAL PRIMARY KEY,
    commissionId INTEGER NOT NULL REFERENCES commission(commissionId) ON DELETE CASCADE,
    imageUrl VARCHAR(500) NOT NULL,
    dateCreated TIMESTAMP NOT NULL DEFAULT NOW()
);
