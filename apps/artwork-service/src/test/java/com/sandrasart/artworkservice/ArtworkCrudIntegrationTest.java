package com.sandrasart.artworkservice;

import com.jayway.jsonpath.JsonPath;
import com.sandrasart.security.JwtTokenService;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Disabled("Outdated vs current API (items vs content), V19 seed removal, and required shape/dimUnit fields")
class ArtworkCrudIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenService jwtTokenService;

    // Test-only bean: JwtTokenService has no default constructor / no Spring
    // annotation. app.jwt.secret must match SecurityConfig's JwtValidator secret.
    @TestConfiguration
    static class JwtTestConfig {

        @Value("${app.jwt.secret}")
        private String jwtSecret;

        @Value("${jwt.expiration-ms:3600000}")
        private long jwtExpirationMs;

        @Bean
        public JwtTokenService jwtTokenService() {
            return new JwtTokenService(jwtSecret, jwtExpirationMs);
        }
    }

    private String createAuthToken() {
        return jwtTokenService.generateToken("admin@sandrasart.ca", "ADMIN");
    }

    // Looks up a V8 fixture artwork's id by title via GET /artworks,
    // since ids can shift between migration runs.
    private Long getArtworkIdByTitle(String title) throws Exception {

        MvcResult result = mockMvc.perform(
                        get("/artworks")
                                .param("category", "table-art")
                                .param("size", "50")
                )
                .andExpect(status().isOk())
                .andReturn();

        String json = result.getResponse().getContentAsString();

        List<Object> idResult = JsonPath.read(
                json,
                "$.data.content[?(@.title=='" + title + "')].id"
        );

        return Long.valueOf(idResult.getFirst().toString());
    }

    // --post---

    @Test
    void createArtworkWithoutTokenReturns401() throws Exception {

        mockMvc.perform(
                        multipart("/artworks")
                                .file(new MockMultipartFile(
                                        "images",
                                        "test.png",
                                        "image/png",
                                        "fake image".getBytes()
                                ))
                                .param("title", "Unauthorized Artwork")
                )
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createArtworkWithTokenWorks() throws Exception {

        String token = createAuthToken();

        mockMvc.perform(
                        multipart("/artworks")
                                .file(new MockMultipartFile(
                                        "images",
                                        "test.png",
                                        "image/png",
                                        "fake image".getBytes()
                                ))
                                .param("title", "Integration Test Artwork")
                                .param("type", "Painting")
                                .param("style", "Abstract")
                                .param("width", "20")
                                .param("height", "20")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk());
    }

    // Proves PROJ-65's role check is enforced, not just that  works.
    @Test
    void createArtworkWithNonAdminTokenReturns403() throws Exception {

        String token = jwtTokenService.generateToken("visitor@sandrasart.ca");

        mockMvc.perform(
                        multipart("/artworks")
                                .file(new MockMultipartFile(
                                        "images",
                                        "test.png",
                                        "image/png",
                                        "fake image".getBytes()
                                ))
                                .param("title", "Should Not Be Created")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isForbidden());
    }

    @Test
    void updateArtworkWithoutTokenReturns401() throws Exception {

        mockMvc.perform(put("/artworks/16"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void updateArtworkWithTokenWorks() throws Exception {

        String token = createAuthToken();
        Long id = getArtworkIdByTitle("ADMIN TEST 2");

        MvcResult result = mockMvc.perform(
                        multipart(HttpMethod.PUT, "/artworks/" + id)
                                .param("title", "ADMIN TEST 2 - Updated")
                                .param("type", "Painting")
                                .param("style", "Minimalist")
                                .param("width", "24")
                                .param("height", "24")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk())
                .andReturn();

        String json = result.getResponse().getContentAsString();
        String updatedTitle = JsonPath.read(json, "$.data.title");
        String updatedStyle = JsonPath.read(json, "$.data.style");

        assertEquals("ADMIN TEST 2 - Updated", updatedTitle);
        assertEquals("Minimalist", updatedStyle);
    }

    @Test
    void updateArtworkWithTokenNotFoundReturns404() throws Exception {

        String token = createAuthToken();

        mockMvc.perform(
                        multipart(HttpMethod.PUT, "/artworks/999999999")
                                .param("title", "Ghost Artwork")
                                .param("type", "Painting")
                                .param("style", "Abstract")
                                .param("width", "10")
                                .param("height", "10")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isNotFound());
    }

    // ---------- DELETE ----------

    @Test
    void deleteArtworkWithoutTokenReturns401() throws Exception {

        mockMvc.perform(delete("/artworks/16"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void deleteArtworkWithTokenWorks() throws Exception {

        String token = createAuthToken();
        Long id = getArtworkIdByTitle("ADMIN TEST 1");

        mockMvc.perform(
                        delete("/artworks/" + id)
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isOk());

        mockMvc.perform(get("/artworks/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteArtworkWithTokenNotFoundReturns404() throws Exception {

        String token = createAuthToken();

        mockMvc.perform(
                        delete("/artworks/999999999")
                                .header("Authorization", "Bearer " + token)
                )
                .andExpect(status().isNotFound());
    }
}