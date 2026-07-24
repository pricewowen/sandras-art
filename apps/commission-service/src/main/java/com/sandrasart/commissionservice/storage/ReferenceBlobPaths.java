package com.sandrasart.commissionservice.storage;

import java.util.Locale;
import java.util.UUID;

// Blob key layout inside AzureBlobContainers.REFERENCES.
public final class ReferenceBlobPaths {

    private ReferenceBlobPaths() {}

    // Path shape commissionId/uuid.ext matches seeded demo rows.
    public static String newImagePath(long commissionId, String originalFilename) {
        String ext = extension(originalFilename);
        return commissionId + "/" + UUID.randomUUID() + ext;
    }

    // Prefer png jpeg jpg from client filename when present. Default becomes .jpg.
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
