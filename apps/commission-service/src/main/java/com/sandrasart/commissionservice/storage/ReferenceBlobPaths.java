package com.sandrasart.commissionservice.storage;

import java.util.Locale;
import java.util.UUID;

// Blob key layout inside AzureBlobContainers.REFERENCES.
// CommissionService.uploadImages builds a path, then AzureBlobStorageService uploads the bytes.
public final class ReferenceBlobPaths {

    // Utility class only. No instances.
    private ReferenceBlobPaths() {}

    // Path shape commissionId/uuid.ext matches seeded demo rows and keeps files grouped by request.
    // Returned string becomes the blob name argument to uploadReference.
    public static String newImagePath(long commissionId, String originalFilename) {
        String ext = extension(originalFilename);
        return commissionId + "/" + UUID.randomUUID() + ext;
    }

    // Prefer png jpeg jpg from the client filename when present. Default becomes .jpg.
    // Extension is cosmetic for the blob key. Content-Type is set separately on upload.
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
