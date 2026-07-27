package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/reset-password.
// Controller loads PasswordResetToken by token, then BCrypt-hashes newPassword onto the customer.
// No JWT is issued here. Client must sign in again with the new password.
public class ResetPasswordRequest {

    // UUID from the password reset email link. Must be unused and not expired.
    @NotBlank
    @Size(max = 255)
    private String token;

    // New password. Re-hashed with BCrypt on success, then the reset token is marked used.
    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String newPassword;

    public String getToken() { return token; }
    public String getNewPassword() { return newPassword; }

    public void setToken(String token) { this.token = token; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
}
