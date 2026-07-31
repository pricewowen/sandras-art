package com.sandrasart.commissionservice.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Set;

// Reference photo rules for token upload route. PNG or JPEG only. No watermark.
// Soft MIME/extension gate is cheap; magic bytes plus ImageIO are the real type checks.
public final class ReferenceImageConstraints {

    // Max files per commission including prior uploads in same window.
    public static final int MAX_FILES = 3;
    // Per file byte cap before pixel read.
    public static final long MAX_BYTES = 10L * 1024L * 1024L;
    // Max pixel box. Portrait or landscape both allowed.
    public static final int MAX_WIDTH = 1920;
    public static final int MAX_HEIGHT = 1080;
    // Min pixel box.
    public static final int MIN_WIDTH = 800;
    public static final int MIN_HEIGHT = 600;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg"
    );

    // PNG signature: 89 50 4E 47 0D 0A 1A 0A
    private static final byte[] PNG_MAGIC = new byte[] {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    };
    // JPEG starts with FF D8 FF
    private static final byte[] JPEG_MAGIC = new byte[] {
            (byte) 0xFF, (byte) 0xD8, (byte) 0xFF
    };

    private ReferenceImageConstraints() {}

    // Detected raster type from file magic. Used for Azure Content-Type and blob key suffix.
    public enum DetectedImageType {
        PNG("image/png", ".png"),
        JPEG("image/jpeg", ".jpg");

        private final String contentType;
        private final String extension;

        DetectedImageType(String contentType, String extension) {
            this.contentType = contentType;
            this.extension = extension;
        }

        public String contentType() {
            return contentType;
        }

        public String extension() {
            return extension;
        }
    }

    // Full validate: soft MIME/ext gate, magic sniff, ImageIO decode, dimensions.
    // Returns the server-chosen type so callers never trust the client Content-Type.
    public static DetectedImageType validate(MultipartFile file) {
        validateUploadBasics(file);
        DetectedImageType detected = sniffMagic(file);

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
        return detected;
    }

    // Size and soft type gate before magic sniff and pixel read.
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
        // Accept either declared type or extension so picky browsers still pass.
        if (!typeOk && !nameOk) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Images must be PNG or JPEG.");
        }
    }

    // Pixel bounds match artwork catalog upload rules.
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

    // Reads only the leading bytes. Client MIME and filename are ignored here.
    static DetectedImageType sniffMagic(MultipartFile file) {
        byte[] header;
        try (InputStream stream = file.getInputStream()) {
            header = stream.readNBytes(8);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Could not read one of the images. Try another PNG or JPEG.");
        }
        if (startsWith(header, PNG_MAGIC)) {
            return DetectedImageType.PNG;
        }
        if (startsWith(header, JPEG_MAGIC)) {
            return DetectedImageType.JPEG;
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Images must be PNG or JPEG.");
    }

    private static boolean startsWith(byte[] data, byte[] prefix) {
        if (data.length < prefix.length) {
            return false;
        }
        for (int i = 0; i < prefix.length; i++) {
            if (data[i] != prefix[i]) {
                return false;
            }
        }
        return true;
    }

    // Allows portrait or landscape within the max box by swapping axes.
    private static boolean fitsMaxBox(int width, int height) {
        return (width <= MAX_WIDTH && height <= MAX_HEIGHT)
                || (width <= MAX_HEIGHT && height <= MAX_WIDTH);
    }

    // Allows portrait or landscape for the min box by swapping axes.
    private static boolean meetsMinBox(int width, int height) {
        return (width >= MIN_WIDTH && height >= MIN_HEIGHT)
                || (width >= MIN_HEIGHT && height >= MIN_WIDTH);
    }
}
