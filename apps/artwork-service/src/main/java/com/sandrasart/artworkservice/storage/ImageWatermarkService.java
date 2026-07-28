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

// Watermark hop between multipart read and Azure blob upload.
// ArtworkService validates basics, then process, then BlobStorageService.upload.
// Commission reference uploads skip this class entirely. They stay unwatermarked.
@Service
public class ImageWatermarkService {

    private static final Logger log = LoggerFactory.getLogger(ImageWatermarkService.class);

    // Watermark overlay strength. Lower keeps photo detail visible under the brand mark.
    private static final float OPACITY = 0.35f;
    // JPEG export quality after watermark is applied. Balances size and catalog clarity.
    private static final float JPEG_QUALITY = 0.92f;

    // Brand PNG loaded once at startup from classpath. Shared across all uploads.
    private final BufferedImage watermark;

    // Loads branding/watermark.png (or configured resource) before any upload can run.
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

    // Multipart stream in, watermarked JPEG bytes out for blob upload.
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
        // Dimension guard before compositing and encoding.
        ArtworkImageConstraints.validateDimensions(width, height);

        // RGB canvas so JPEG encode has no alpha channel surprises.
        BufferedImage canvas = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = canvas.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setColor(java.awt.Color.WHITE);
            g.fillRect(0, 0, width, height);
            // Draw original photo full frame.
            g.drawImage(photo, 0, 0, null);

            // Overlay brand watermark at reduced opacity.
            g.setComposite(AlphaComposite.getInstance(AlphaComposite.SRC_OVER, OPACITY));
            drawWatermarkCover(g, watermark, width, height);
        } finally {
            g.dispose();
        }

        // Always export JPEG for consistent blob content type.
        byte[] jpeg = encodeJpeg(canvas);
        return new WatermarkedImage(jpeg, "image/jpeg");
    }

    // Scale watermark to cover canvas without stretching aspect ratio.
    // Centered cover crop style. Edges may extend past the photo bounds.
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

    // Compress canvas to JPEG bytes at JPEG_QUALITY for the blob upload hop.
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

    // Byte wrapper passed from watermark step into blob upload.
    public record WatermarkedImage(byte[] bytes, String contentType) {
        // Fresh stream for each Azure upload call.
        public ByteArrayInputStream inputStream() {
            return new ByteArrayInputStream(bytes);
        }

        // Byte length for BlobClient.upload content-length.
        public long length() {
            return bytes.length;
        }
    }
}
