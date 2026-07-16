package com.sandrasart.commissionservice.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.Set;

/** Reference photos: PNG/JPEG, ≤10 MB. No dimension clamp (customer phone photos vary). */
public final class ReferenceImageConstraints {

    public static final int MAX_FILES = 5;
    public static final long MAX_BYTES = 10L * 1024L * 1024L;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg"
    );

    private ReferenceImageConstraints() {}

    public static void validateUploadBasics(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image file is required.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Each image must be 10 MB or smaller.");
        }
        String contentType = file.getContentType();
        String normalizedType = contentType == null ? "" : contentType.trim().toLowerCase(Locale.ROOT);
        String filename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        boolean typeOk = ALLOWED_CONTENT_TYPES.contains(normalizedType);
        boolean nameOk = filename.toLowerCase(Locale.ROOT).matches(".*\\.(png|jpe?g)$");
        if (!typeOk && !nameOk) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Images must be PNG or JPEG.");
        }
    }
}
