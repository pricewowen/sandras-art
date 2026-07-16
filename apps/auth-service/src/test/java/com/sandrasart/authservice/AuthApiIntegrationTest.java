package com.sandrasart.authservice;

import com.sandrasart.authservice.config.SecurityConfig;
import com.sandrasart.authservice.controller.AuthController;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.hamcrest.Matchers.notNullValue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * PROJ-73 — auth login happy path (slice test; repositories mocked, login is DB-backed).
 */
@WebMvcTest(controllers = AuthController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = {
        "app.jwt.secret=integration-test-jwt-secret-must-be-at-least-256-bits-long-for-hmac",
        "app.jwt.expiration-ms=86400000"
})
class AuthApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private AdminRepository adminRepository;

    @MockitoBean
    private CustomerRepository customerRepository;

    @Test
    void login_withValidAdminCredentials_returnsToken() throws Exception {
        Admin admin = new Admin();
        admin.setEmail("admin@sandrasart.ca");
        admin.setPasswordHash(passwordEncoder.encode("SandrasArt1!"));
        admin.setRole("ADMIN");
        admin.setEnabled(true);
        when(adminRepository.findByEmail("admin@sandrasart.ca")).thenReturn(Optional.of(admin));
        when(customerRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "admin@sandrasart.ca",
                                  "password": "SandrasArt1!"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token", notNullValue()))
                .andExpect(jsonPath("$.data.role").value("ADMIN"));
    }

    @Test
    void login_withInvalidPassword_returns401() throws Exception {
        Admin admin = new Admin();
        admin.setEmail("admin@sandrasart.ca");
        admin.setPasswordHash(passwordEncoder.encode("SandrasArt1!"));
        admin.setRole("ADMIN");
        admin.setEnabled(true);
        when(adminRepository.findByEmail("admin@sandrasart.ca")).thenReturn(Optional.of(admin));

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "admin@sandrasart.ca",
                                  "password": "wrong-password"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }
}
