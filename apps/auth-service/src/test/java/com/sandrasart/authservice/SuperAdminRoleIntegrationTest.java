package com.sandrasart.authservice.controller;

import com.sandrasart.security.JwtTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@SpringBootTest
@AutoConfigureMockMvc
class SuperAdminRoleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;


    @Autowired
    private JwtTokenService jwtTokenService;



    /*
     * PROJ: Super admin role + JWT role claims
     *
     * Verifies:
     * - SUPER_ADMIN can access user management routes
     * - ADMIN cannot access SUPER_ADMIN routes
     *
     * Endpoint used:
     * /api/v1/admin/users
     *
     * This controller will be provided by the user-management feature.
     */



    @Test
    void superAdminCanListUsers() throws Exception {

        String token = jwtTokenService.generateToken(
                "dev@sandrasart.ca",
                "SUPER_ADMIN"
        );

        mockMvc.perform(
                        get("/api/v1/admin/users")
                                .header(
                                        "Authorization",
                                        "Bearer " + token
                                )
                )
                .andExpect(status().isOk());
    }

    @Test
    void superAdminCanCreateUsers() throws Exception {


        String token = jwtTokenService.generateToken(
                "dev@sandrasart.ca",
                "SUPER_ADMIN"
        );

        String requestBody = """
                {
                    "email": "admin@sandrasart.ca",
                    "role": "ADMIN"
                }
                """;

        mockMvc.perform(
                        post("/api/v1/admin/users")
                                .header(
                                        "Authorization",
                                        "Bearer " + token
                                )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )
                .andExpect(status().isCreated());

    }



    @Test
    void adminCannotListUsers() throws Exception {


        String token = jwtTokenService.generateToken(
                "admin@sandrasart.ca",
                "ADMIN"
        );


        mockMvc.perform(
                        get("/api/v1/admin/users")
                                .header(
                                        "Authorization",
                                        "Bearer " + token
                                )
                )
                .andExpect(status().isForbidden());

    }



    @Test
    void adminCannotCreateUsers() throws Exception {


        String token = jwtTokenService.generateToken(
                "admin@sandrasart.ca",
                "ADMIN"
        );


        String requestBody = """
                {
                    "email": "fakeadmin@sandrasart.ca",,
                    "role": "ADMIN"
                }
                """;


        mockMvc.perform(
                        post("/api/v1/admin/users")
                                .header(
                                        "Authorization",
                                        "Bearer " + token
                                )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(requestBody)
                )
                .andExpect(status().isForbidden());

    }

    @Test
    void noTokenCannotAccessSuperAdminRoutes() throws Exception {

        mockMvc.perform(
                        get("/api/v1/admin/users")
                )
                .andExpect(status().isUnauthorized());

    }

}