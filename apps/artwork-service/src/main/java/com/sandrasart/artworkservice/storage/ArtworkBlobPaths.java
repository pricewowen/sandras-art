package com.sandrasart.artworkservice.storage;

import java.util.UUID;

/**
 * Blob path layout inside the {@link AzureBlobContainers#ARTWORKS} container.
 *
 * <ul>
 *   <li>Shop listings → {@code listings/{artworkId}/{uuid}.jpg}</li>
 *   <li>Portfolio pieces → {@code pieces/{artworkId}/{uuid}.jpg}</li>
 * </ul>
 */
public final class ArtworkBlobPaths {

    private ArtworkBlobPaths() {}

    public static String newImagePath(String listingType, long artworkId) {
        String folder = isShop(listingType) ? "listings" : "pieces";
        return folder + "/" + artworkId + "/" + UUID.randomUUID() + ".jpg";
    }

    private static boolean isShop(String listingType) {
        return listingType != null && "shop".equalsIgnoreCase(listingType.trim());
    }
}
