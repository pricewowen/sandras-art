package com.sandrasart.commissionservice.storage;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Unit tests for magic sniff plus ImageIO gates on reference uploads.
class ReferenceImageConstraintsTest {

    @Test
    void validate_acceptsPngAndReturnsPngTypeEvenWhenClientLiesAboutJpeg() throws Exception {
        byte[] png = rasterBytes("png", 800, 600);
        MockMultipartFile file = new MockMultipartFile(
                "images",
                "photo.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                png);

        ReferenceImageConstraints.DetectedImageType detected =
                ReferenceImageConstraints.validate(file);

        assertEquals(ReferenceImageConstraints.DetectedImageType.PNG, detected);
        assertEquals("image/png", detected.contentType());
        assertEquals(".png", detected.extension());
    }

    @Test
    void validate_acceptsJpegAndReturnsJpegTypeEvenWhenClientLiesAboutPng() throws Exception {
        byte[] jpeg = rasterBytes("jpg", 800, 600);
        MockMultipartFile file = new MockMultipartFile(
                "images",
                "photo.png",
                MediaType.IMAGE_PNG_VALUE,
                jpeg);

        ReferenceImageConstraints.DetectedImageType detected =
                ReferenceImageConstraints.validate(file);

        assertEquals(ReferenceImageConstraints.DetectedImageType.JPEG, detected);
        assertEquals("image/jpeg", detected.contentType());
        assertEquals(".jpg", detected.extension());
    }

    @Test
    void validate_rejectsHtmlDisguisedAsPng() {
        byte[] html = "<html><script>alert(1)</script></html>".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "images",
                "evil.png",
                MediaType.IMAGE_PNG_VALUE,
                html);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ReferenceImageConstraints.validate(file));
        assertTrue(ex.getReason() != null && ex.getReason().contains("PNG or JPEG"));
    }

    @Test
    void validate_rejectsSvgDisguisedAsJpeg() {
        byte[] svg = """
                <?xml version="1.0"?>
                <svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>
                """.getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "images",
                "evil.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                svg);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ReferenceImageConstraints.validate(file));
        assertTrue(ex.getReason() != null && ex.getReason().contains("PNG or JPEG"));
    }

    @Test
    void sniffMagic_rejectsRandomBytesLabeledAsPng() {
        byte[] random = new byte[] {0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07};
        MockMultipartFile file = new MockMultipartFile(
                "images",
                "noise.png",
                MediaType.IMAGE_PNG_VALUE,
                random);

        assertThrows(
                ResponseStatusException.class,
                () -> ReferenceImageConstraints.sniffMagic(file));
    }

    @Test
    void newImagePath_usesServerExtensionNotFilename() {
        String path = ReferenceBlobPaths.newImagePath(42L, ".png");
        assertTrue(path.startsWith("42/"));
        assertTrue(path.endsWith(".png"));
    }

    // Builds a solid-color raster that meets min dimensions and encodes as PNG or JPEG.
    private static byte[] rasterBytes(String format, int width, int height) throws Exception {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.LIGHT_GRAY);
        g.fillRect(0, 0, width, height);
        g.dispose();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (!ImageIO.write(image, format, out)) {
            throw new IllegalStateException("No ImageIO writer for " + format);
        }
        return out.toByteArray();
    }
}
