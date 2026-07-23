package com.sandrasart.artworkservice.storage;

// Azure container name constants used by upload and delete paths
public final class AzureBlobContainers {

    // Public catalog images for shop listings and portfolio pieces
    public static final String ARTWORKS = "artworks";

    // Private commission reference photos (parsed on delete for legacy URLs)
    public static final String REFERENCES = "references";

    // Utility class. No instances
    private AzureBlobContainers() {}
}
