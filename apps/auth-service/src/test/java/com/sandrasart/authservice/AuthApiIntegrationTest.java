package com.sandrasart.authservice;

import com.sandrasart.authservice.config.SecurityConfig;
import com.sandrasart.authservice.client.EmailOwnershipClient;
import com.sandrasart.authservice.controller.AuthController;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.notification.EmailNotificationService;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.authservice.repository.PasswordResetTokenRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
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
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * PROJ-73. Auth login happy path (slice test with repositories mocked and login DB-backed).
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

    @MockitoBean
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @MockitoBean
    private com.sandrasart.authservice.repository.EmailChangeTokenRepository emailChangeTokenRepository;

    @MockitoBean
    private com.sandrasart.authservice.repository.EmailVerificationTokenRepository emailVerificationTokenRepository;

    @MockitoBean
    private EmailNotificationService emailNotificationService;

    @MockitoBean
    private EmailOwnershipClient emailOwnershipClient;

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

    @Test
    void register_createsCustomerAccount() throws Exception {
        when(adminRepository.existsByEmail("guest@example.com")).thenReturn(false);
        when(customerRepository.existsByEmail("guest@example.com")).thenReturn(false);
        when(customerRepository.save(any(Customer.class))).thenAnswer(invocation -> {
            Customer saved = invocation.getArgument(0);
            saved.setId(42L);
            return saved;
        });
        when(emailVerificationTokenRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Guest",
                                  "lastName": "User",
                                  "email": "Guest@Example.com",
                                  "password": "SecurePass1!"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("guest@example.com"));

        ArgumentCaptor<Customer> captor = ArgumentCaptor.forClass(Customer.class);
        verify(customerRepository).save(captor.capture());
        Customer saved = captor.getValue();
        assertEquals("guest@example.com", saved.getEmail());
        assertEquals("Guest", saved.getFirstName());
        assertTrue(passwordEncoder.matches("SecurePass1!", saved.getPasswordHash()));
        org.junit.jupiter.api.Assertions.assertFalse(saved.isEmailVerified());
        verify(emailNotificationService).sendSignupVerificationEmail(
                eq("guest@example.com"), eq("Guest"), anyString(), anyBoolean());
    }

    @Test
    void register_withAdminEmail_returns409() throws Exception {
        when(adminRepository.existsByEmail("admin@sandrasart.ca")).thenReturn(true);

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Not",
                                  "lastName": "Admin",
                                  "email": "admin@sandrasart.ca",
                                  "password": "SecurePass1!"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));

        verify(customerRepository, never()).save(any(Customer.class));
    }
}
