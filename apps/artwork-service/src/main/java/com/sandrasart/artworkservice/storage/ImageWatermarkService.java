package com.sandrasart.artworkservice.storage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.AlphaComposite;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Iterator;

/**
 * Applies the brand watermark to catalog artwork before blob upload.
 *
 * Practice:
 * - Scale watermark uniformly (cover) so it fills the photo with no gaps and no stretch distortion
 * - Soft opacity so the mark protects without hiding the work
 * - Export once as high-quality JPEG (industry default for photo delivery)
 */
@Service
public class ImageWatermarkService {

    private static final Logger log = LoggerFactory.getLogger(ImageWatermarkService.class);

    private static final float OPACITY = 0.35f;
    private static final float JPEG_QUALITY = 0.92f;

    private final BufferedImage watermark;

    public ImageWatermarkService(
            ResourceLoader resourceLoader,
            @Value("${app.artwork.watermark-resource:classpath:branding/watermark.png}")
                    String watermarkResource) {
        Resource resource = resourceLoader.getResource(watermarkResource);
        if (!resource.exists()) {
            throw new IllegalStateException(
                    "Watermark asset missing at " + watermarkResource
                            + ". Place branding/watermark.png on the artwork-service classpath.");
        }
        try (InputStream in = resource.getInputStream()) {
            BufferedImage loaded = ImageIO.read(in);
            if (loaded == null) {
                throw new IllegalStateException("Could not decode watermark PNG: " + watermarkResource);
            }
            this.watermark = loaded;
            log.info(
                    "Loaded artwork watermark {}×{} from {}",
                    loaded.getWidth(),
                    loaded.getHeight(),
                    watermarkResource);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load watermark: " + watermarkResource, e);
        }
    }

    /**
     * Validates the upload, composites the watermark, and returns JPEG bytes.
     */
    public WatermarkedImage process(InputStream source, String originalFilename) {
        BufferedImage photo;
        try {
            photo = ImageIO.read(source);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Could not read one of the images. Try another PNG or JPEG.");
        }
        if (photo == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Could not read one of the images. Try another PNG or JPEG.");
        }

        int width = photo.getWidth();
        int height = photo.getHeight();
        ArtworkImageConstraints.validateDimensions(width, height);

        BufferedImage canvas = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = canvas.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setColor(java.awt.Color.WHITE);
            g.fillRect(0, 0, width, height);
            g.drawImage(photo, 0, 0, null);

            g.setComposite(AlphaComposite.getInstance(AlphaComposite.SRC_OVER, OPACITY));
            drawWatermarkCover(g, watermark, width, height);
        } finally {
            g.dispose();
        }

        byte[] jpeg = encodeJpeg(canvas);
        return new WatermarkedImage(jpeg, "image/jpeg");
    }

    /**
     * Uniform scale-to-cover (like CSS object-fit: cover): no aspect distortion, no gaps.
     */
    static void drawWatermarkCover(Graphics2D g, BufferedImage mark, int canvasW, int canvasH) {
        int wmW = mark.getWidth();
        int wmH = mark.getHeight();
        if (wmW <= 0 || wmH <= 0 || canvasW <= 0 || canvasH <= 0) return;

        double scale = Math.max((double) canvasW / wmW, (double) canvasH / wmH);
        int drawW = (int) Math.ceil(wmW * scale);
        int drawH = (int) Math.ceil(wmH * scale);
        int x = (canvasW - drawW) / 2;
        int y = (canvasH - drawH) / 2;
        g.drawImage(mark, x, y, drawW, drawH, null);
    }

    private static byte[] encodeJpeg(BufferedImage image) {
        try {
            Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpg");
            if (!writers.hasNext()) {
                throw new IllegalStateException("No JPEG ImageWriter available");
            }
            ImageWriter writer = writers.next();
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            try (ImageOutputStream ios = ImageIO.createImageOutputStream(buffer)) {
                writer.setOutput(ios);
                ImageWriteParam param = writer.getDefaultWriteParam();
                if (param.canWriteCompressed()) {
                    param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                    param.setCompressionQuality(JPEG_QUALITY);
                }
                writer.write(null, new IIOImage(image, null, null), param);
            } finally {
                writer.dispose();
            }
            return buffer.toByteArray();
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Failed to encode watermarked image.");
        }
    }

    public record WatermarkedImage(byte[] bytes, String contentType) {
        public ByteArrayInputStream inputStream() {
            return new ByteArrayInputStream(bytes);
        }

        public long length() {
            return bytes.length;
        }
    }
}
