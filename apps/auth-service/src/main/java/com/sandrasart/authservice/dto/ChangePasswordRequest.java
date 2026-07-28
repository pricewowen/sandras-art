package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for PATCH /auth/me/password.
// Caller must prove currentPassword, then newPassword is BCrypt-hashed onto admin or customer.
// Existing JWTs stay valid until expiry. Only the stored hash changes.
public class ChangePasswordRequest {

    // Must match the current BCrypt hash before the new password is saved.
    @NotBlank
    @Size(max = 72)
    private String currentPassword;

    // Re-hashed with BCrypt on success. Existing JWT stays valid until expiry.
    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String newPassword;

    public String getCurrentPassword() { return currentPassword; }
    public String getNewPassword() { return newPassword; }

    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
