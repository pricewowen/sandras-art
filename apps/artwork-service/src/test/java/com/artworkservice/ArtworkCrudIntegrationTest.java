package com.sandrasart.artworkservice.controller;

import com.sandrasart.security.JwtTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


/*
 * Integration tests for protected artwork endpoints.
 *
 * These tests verify:
 *
 * - Requests without JWT return 401 Unauthorized.
 * - Authenticated requests can access artwork upload endpoints.
 *
 * Current branch security:
 * - JWT authentication is checked.
 * - Role-based authorization is not implemented yet.
 *
 * V8 migrations used, when tests run, it is through id. Be cautious of id changes.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ArtworkCrudIntegrationTest {


    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenService jwtTokenService;


    /*
     * Creates a JWT token for an authenticated user.
     *
     * The current JwtTokenService only accepts
     * the email/subject value.
     *
     * Future role claims (ADMIN/SUPER_ADMIN)
     * will be added after security changes merge.
     */
    private String createAuthToken() {

        return jwtTokenService.generateToken(
                "admin@sandrasart.ca"
        );
    }



    /*
     * POST /artworks without JWT.
     *
     * Expected:
     * 401 Unauthorized
     */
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
                                .param(
                                        "title",
                                        "Unauthorized Artwork"
                                )
                )
                .andExpect(status().isUnauthorized());

    }



    /*
     * POST /artworks with JWT.
     *
     * Tests multipart artwork upload.
     *
     * Expected:
     * 200 OK
     */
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
                                .param(
                                        "title",
                                        "Integration Test Artwork"
                                )
                                .param(
                                        "type",
                                        "Painting"
                                )
                                .param(
                                        "style",
                                        "Abstract"
                                )
                                .param(
                                        "width",
                                        "20"
                                )
                                .param(
                                        "height",
                                        "20"
                                )
                                .header(
                                        "Authorization",
                                        "Bearer " + token
                                )
                )
                .andExpect(status().isOk());

    }



    /*
     * PUT /artworks/{id} without JWT.
     *
     * Expected:
     * 401 Unauthorized
     */
    @Test
    void updateArtworkWithoutTokenReturns401() throws Exception {


        mockMvc.perform(
                        put("/artworks/16")
                )
                .andExpect(status().isUnauthorized());

    }



    /*
     * DELETE /artworks/{id} without JWT.
     *
     * Expected:
     * 401 Unauthorized
     */
    @Test
    void deleteArtworkWithoutTokenReturns401() throws Exception {


        mockMvc.perform(
                        delete("/artworks/16")
                )
                .andExpect(status().isUnauthorized());

    }

}