package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// DTO for super admin updating an admin account — disable or reset password
public class UpdateAdminRequest {

    // Set to false to disable the account
    private Boolean enabled;

    // New password — optional; only updated if provided
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    public Boolean getEnabled() { return enabled; }
    public String getPassword() { return password; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setPassword(String password) { this.password = password; }
}
