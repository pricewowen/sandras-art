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

// First gate on multipart upload before watermark and blob hops.
// ArtworkService calls validate or validateUploadBasics, then ImageWatermarkService.process.
public final class ArtworkImageConstraints {

    // Max pixel box. Portrait or landscape orientation both allowed.
    public static final int MAX_WIDTH = 1920;
    public static final int MAX_HEIGHT = 1080;
    // Min pixel box. Smaller uploads rejected before watermark runs.
    public static final int MIN_WIDTH = 800;
    public static final int MIN_HEIGHT = 600;
    // Per file cap before reading image bytes.
    public static final long MAX_BYTES = 10L * 1024L * 1024L;

    // MIME types accepted when browser sends content type reliably.
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg"
    );

    // Utility class. No instances.
    private ArtworkImageConstraints() {}

    // Full validate on multipart file including pixel read.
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

    // Size and type only. Used before watermark re-reads the stream.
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
        // Accept either a known MIME type or a png/jpeg filename extension.
        boolean typeOk = ALLOWED_CONTENT_TYPES.contains(normalizedType);
        boolean nameOk = filename.toLowerCase(Locale.ROOT).matches(".*\\.(png|jpe?g)$");
        if (!typeOk && !nameOk) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Images must be PNG or JPEG.");
        }
    }

    // Called again inside ImageWatermarkService after decode.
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

    // Allows portrait or landscape orientation within max box.
    private static boolean fitsMaxBox(int width, int height) {
        return (width <= MAX_WIDTH && height <= MAX_HEIGHT)
                || (width <= MAX_HEIGHT && height <= MAX_WIDTH);
    }

    // Allows portrait or landscape orientation above the min box.
    private static boolean meetsMinBox(int width, int height) {
        return (width >= MIN_WIDTH && height >= MIN_HEIGHT)
                || (width >= MIN_HEIGHT && height >= MIN_WIDTH);
    }
}
