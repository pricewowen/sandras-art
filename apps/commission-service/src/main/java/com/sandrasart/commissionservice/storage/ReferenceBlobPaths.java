package com.sandrasart.commissionservice.storage;

import java.util.UUID;

// Blob key layout inside AzureBlobContainers.REFERENCES.
// CommissionService.uploadImages builds a path, then AzureBlobStorageService uploads the bytes.
public final class ReferenceBlobPaths {

    // Utility class only. No instances.
    private ReferenceBlobPaths() {}

    // Path shape commissionId/uuid.ext. Extension comes from magic sniff, not the client filename.
    // Returned string becomes the blob name argument to uploadReference.
    public static String newImagePath(long commissionId, String extension) {
        String ext = normalizeExtension(extension);
        return commissionId + "/" + UUID.randomUUID() + ext;
    }

    // Keeps a leading dot. Defaults to .jpg when blank.
    private static String normalizeExtension(String extension) {
        if (extension == null || extension.isBlank()) {
            return ".jpg";
        }
        String trimmed = extension.trim();
        return trimmed.startsWith(".") ? trimmed : "." + trimmed;
    }
}
