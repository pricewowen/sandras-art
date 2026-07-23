package com.sandrasart.artworkservice.storage;

import java.util.UUID;

// Blob key layout inside AzureBlobContainers.ARTWORKS
public final class ArtworkBlobPaths {

    private ArtworkBlobPaths() {}

    // New upload path. Shop uses listings folder, portfolio uses pieces folder
    public static String newImagePath(String listingType, long artworkId) {
        String folder = isShop(listingType) ? "listings" : "pieces";
        return folder + "/" + artworkId + "/" + UUID.randomUUID() + ".jpg";
    }

    // Shop listings use listings folder. Portfolio pieces use pieces folder
    private static boolean isShop(String listingType) {
        return listingType != null && "shop".equalsIgnoreCase(listingType.trim());
    }
}
