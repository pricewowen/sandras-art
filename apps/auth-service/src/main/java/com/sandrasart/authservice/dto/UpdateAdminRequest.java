package com.sandrasart.authservice.dto;

// DTO for super admin updating an admin account — disable or reset password
public class UpdateAdminRequest {

    // Set to false to disable the account
    private Boolean enabled;

    // New password — optional; only updated if provided
    private String password;

    public Boolean getEnabled() { return enabled; }
    public String getPassword() { return password; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setPassword(String password) { this.password = password; }
}
