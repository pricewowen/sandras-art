package com.sandrasart.artworkservice.storage;

import java.util.UUID;

// Blob key layout inside AzureBlobContainers.ARTWORKS.
// ArtworkService calls newImagePath after watermark, then BlobStorageService.upload.
public final class ArtworkBlobPaths {

    // Utility class. No instances.
    private ArtworkBlobPaths() {}

    // New upload path. Shop uses listings folder, portfolio uses pieces folder.
    // Path shape is folder/artworkId/uuid.jpg so deletes stay scoped per artwork.
    public static String newImagePath(String listingType, long artworkId) {
        String folder = isShop(listingType) ? "listings" : "pieces";
        return folder + "/" + artworkId + "/" + UUID.randomUUID() + ".jpg";
    }

    // Shop listings use listings folder. Portfolio pieces use pieces folder.
    private static boolean isShop(String listingType) {
        return listingType != null && "shop".equalsIgnoreCase(listingType.trim());
    }
}
