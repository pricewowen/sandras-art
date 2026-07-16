package com.sandrasart.artworkservice.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Set;

/**
 * Validates artwork images before they are written to Azure Blob Storage.
 * Max: 1920×1080 (either orientation). Min: 800×600 (either orientation).
 */
public final class ArtworkImageConstraints {

    public static final int MAX_WIDTH = 1920;
    public static final int MAX_HEIGHT = 1080;
    public static final int MIN_WIDTH = 800;
    public static final int MIN_HEIGHT = 600;
    public static final long MAX_BYTES = 10L * 1024L * 1024L;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg"
    );

    private ArtworkImageConstraints() {}

    public static void validate(MultipartFile file) {
        validateUploadBasics(file);

        BufferedImage image;
        try (InputStream stream = file.getInputStream()) {
            image = ImageIO.read(stream);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Could not read one of the images. Try another PNG or JPEG.");
        }

        if (image == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Could not read one of the images. Try another PNG or JPEG.");
        }

        validateDimensions(image.getWidth(), image.getHeight());
    }

    /** Size and type only — used before watermark processing that re-reads pixels. */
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

    public static void validateDimensions(int width, int height) {
        if (width < 1 || height < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Could not read one of the images. Try another PNG or JPEG.");
        }

        if (!meetsMinBox(width, height)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Each image must be at least " + MIN_WIDTH + "×" + MIN_HEIGHT + " pixels.");
        }

        if (!fitsMaxBox(width, height)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Each image must fit within " + MAX_WIDTH + "×" + MAX_HEIGHT + " pixels.");
        }
    }

    private static boolean fitsMaxBox(int width, int height) {
        return (width <= MAX_WIDTH && height <= MAX_HEIGHT)
                || (width <= MAX_HEIGHT && height <= MAX_WIDTH);
    }

    private static boolean meetsMinBox(int width, int height) {
        return (width >= MIN_WIDTH && height >= MIN_HEIGHT)
                || (width >= MIN_HEIGHT && height >= MIN_WIDTH);
    }
}
