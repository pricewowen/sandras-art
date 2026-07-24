package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for PATCH /admin/users/{id}. SUPER_ADMIN only.
// Partial update. Null fields are left unchanged on the admin row.
public class UpdateAdminRequest {

    // Set false to soft-disable staff login. JwtAuthFilter then rejects existing tokens via enabled check.
    private Boolean enabled;

    // Optional new password. BCrypt re-hash when provided. Null means keep the current hash.
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    public Boolean getEnabled() { return enabled; }
    public String getPassword() { return password; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setPassword(String password) { this.password = password; }
}
