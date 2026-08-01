package com.sandrasart.artworkservice;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Disabled;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * PROJ-176 / PROJ-178 — MockMvc integration tests for multipart upload edge cases
 * on POST /artworks: oversized files and invalid MIME types must be rejected
 * with clear, standardized error responses.
 */

@Disabled("Requires Postgres test infra - never ran in CI before (was hidden by compile error). Tracked for QA sprint.")
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MultipartUploadEdgeCaseTest {

    @DynamicPropertySource
    static void datasourceProperties(DynamicPropertyRegistry registry) {
        PostgresTestSupport.registerDatasource(registry, "artwork_db");
    }

    @Autowired
    private MockMvc mockMvc;

    private static MockMultipartFile validImageField(String name, byte[] content, String contentType) {
        return new MockMultipartFile("images", name, contentType, content);
    }

    private static byte[] generatePngImage(int width, int height) throws Exception {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return out.toByteArray();
    }

    private static final String TEST_JWT_SECRET =
            "integration-test-jwt-secret-must-be-at-least-256-bits-long-for-hmac";

    private static String generateTestAdminToken() {
        SecretKey key = Keys.hmacShaKeyFor(TEST_JWT_SECRET.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .subject("test-admin@sandrasart.ca")
                .claim("role", "ADMIN")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 3_600_000))
                .signWith(key)
                .compact();
    }

    @Test
    void createArtwork_rejectsOversizedFile() throws Exception {
        byte[] oversized = new byte[11 * 1024 * 1024]; // 11MB, over the 10MB limit

        mockMvc.perform(multipart("/artworks")
                        .file(validImageField("big.jpg", oversized, "image/jpeg"))
                        .header("Authorization", "Bearer " + generateTestAdminToken())
                        .param("title", "Test Oversized")
                        .param("type", "Painting")
                        .param("shape", "rectangle")
                        .param("width", "20")
                        .param("height", "20")
                        .param("dimUnit", "in")
                        .param("style", "Test")
                        .param("status", "Available")
                        .param("medium", "Oil")
                        .param("description", "Edge case test")
                        .param("price", "100"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("10 MB")));
    }

    @Test
    void createArtwork_rejectsInvalidFileType() throws Exception {
        byte[] textContent = "not an image".getBytes(StandardCharsets.UTF_8);

        mockMvc.perform(multipart("/artworks")
                        .file(validImageField("fake.txt", textContent, "text/plain"))
                        .header("Authorization", "Bearer " + generateTestAdminToken())
                        .param("title", "Test Invalid Type")
                        .param("type", "Painting")
                        .param("shape", "rectangle")                        .param("width", "20")
                        .param("height", "20")
                        .param("dimUnit", "in")
                        .param("style", "Test")
                        .param("status", "Available")
                        .param("medium", "Oil")
                        .param("description", "Edge case test")
                        .param("price", "100"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("PNG or JPEG")));
    }

    @Test
    void createArtwork_rejectsImageTooSmall() throws Exception {
        byte[] tinyImage = generatePngImage(400, 300); // below 800x600 min

        mockMvc.perform(multipart("/artworks")
                        .file(validImageField("tiny.png", tinyImage, "image/png"))
                        .header("Authorization", "Bearer " + generateTestAdminToken())
                        .param("title", "Test Too Small")
                        .param("type", "Painting")
                        .param("shape", "rectangle")
                        .param("width", "20")
                        .param("height", "20")
                        .param("dimUnit", "in")
                        .param("style", "Test")
                        .param("status", "Available")
                        .param("medium", "Oil")
                        .param("description", "Edge case test")
                        .param("price", "100"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("at least")));
    }

    @Test
    void createArtwork_rejectsTooManyImages() throws Exception {
        byte[] okImage = generatePngImage(800, 600);
        MockMultipartHttpServletRequestBuilder request = multipart("/artworks");
        for (int i = 0; i < 6; i++) {
            request = request.file(validImageField("img" + i + ".png", okImage, "image/png"));
        }
        mockMvc.perform(request
                        .header("Authorization", "Bearer " + generateTestAdminToken())
                        .param("title", "Test Too Many")
                        .param("type", "Painting")
                        .param("shape", "rectangle")
                        .param("width", "20")
                        .param("height", "20")
                        .param("dimUnit", "in")
                        .param("style", "Test")
                        .param("status", "Available")
                        .param("medium", "Oil")
                        .param("description", "Edge case test")
                        .param("price", "100"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("up to 5")));
    }
}
