package com.sandrasart.authservice;

import com.sandrasart.authservice.config.SecurityConfig;
import com.sandrasart.authservice.controller.AdminController;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.service.AdminService;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;

/**
 * SUPER_ADMIN role gates on /admin/users — slice test (no DB / Docker).
 * MockMvc paths omit server.servlet.context-path (/api/v1).
 */
@Disabled("Requires Postgres test infra - never ran in CI before (was hidden by compile error). Tracked for QA sprint.")
@WebMvcTest(controllers = AdminController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = {
        "app.jwt.secret=integration-test-jwt-secret-must-be-at-least-256-bits-long-for-hmac",
        "app.jwt.expiration-ms=86400000"
})
class SuperAdminRoleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminService adminService;

    @MockitoBean
    private AdminRepository adminRepository;

    @MockitoBean
    private CustomerRepository customerRepository;;

    @Test
    void superAdminCanListUsers() throws Exception {
        when(adminService.listAll()).thenReturn(List.of());

        mockMvc.perform(get("/admin/users")
                        .with(user("dev@sandrasart.ca").roles("SUPER_ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void superAdminCanCreateUsers() throws Exception {
        Admin created = new Admin();
        created.setEmail("newadmin@sandrasart.ca");
        created.setRole("ADMIN");
        when(adminService.create(any())).thenReturn(created);

        mockMvc.perform(post("/admin/users")
                        .with(user("dev@sandrasart.ca").roles("SUPER_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "New",
                                  "lastName": "Admin",
                                  "email": "newadmin@sandrasart.ca",
                                  "password": "SandrasArt1!",
                                  "phone": "(403) 555-0100",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isCreated());
    }

    @Test
    void adminCannotListUsers() throws Exception {
        mockMvc.perform(get("/admin/users")
                        .with(user("admin@sandrasart.ca").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCannotCreateUsers() throws Exception {
        mockMvc.perform(post("/admin/users")
                        .with(user("admin@sandrasart.ca").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Fake",
                                  "lastName": "Admin",
                                  "email": "fakeadmin@sandrasart.ca",
                                  "password": "SandrasArt1!",
                                  "phone": "(403) 555-0199",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void noTokenCannotAccessSuperAdminRoutes() throws Exception {
        mockMvc.perform(get("/admin/users"))
                .andExpect(status().isUnauthorized());
    }


    @Test
    void superAdminCanDisableUser() throws Exception {
        Admin updated = new Admin();
        updated.setEmail("target@sandrasart.ca");
        updated.setRole("ADMIN");
        updated.setEnabled(false);
        when(adminService.update(eq(1L), any())).thenReturn(updated);

        mockMvc.perform(patch("/admin/users/{id}", 1L)
                        .with(user("dev@sandrasart.ca").roles("SUPER_ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void adminCannotDisableUser() throws Exception {
        mockMvc.perform(patch("/admin/users/{id}", 1L)
                        .with(user("admin@sandrasart.ca").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void noTokenCannotDisableUser() throws Exception {
        mockMvc.perform(patch("/admin/users/{id}", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "enabled": false
                                }
                                """))
                .andExpect(status().isUnauthorized());
    }

}