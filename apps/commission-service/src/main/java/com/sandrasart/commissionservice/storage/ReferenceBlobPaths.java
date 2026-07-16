package com.sandrasart.commissionservice.storage;

import java.util.Locale;
import java.util.UUID;

/** Paths: {commissionId}/{uuid}.{ext} — same shape as seeded 0/{uuid}.png. */
public final class ReferenceBlobPaths {

    private ReferenceBlobPaths() {}

    public static String newImagePath(long commissionId, String originalFilename) {
        String ext = extension(originalFilename);
        return commissionId + "/" + UUID.randomUUID() + ext;
    }

    private static String extension(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return ".jpg";
        }
        String lower = originalFilename.trim().toLowerCase(Locale.ROOT);
        if (lower.endsWith(".png")) return ".png";
        if (lower.endsWith(".jpeg")) return ".jpeg";
        if (lower.endsWith(".jpg")) return ".jpg";
        return ".jpg";
    }
}
