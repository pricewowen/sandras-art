package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/forgot-password.
// When a customer matches, controller creates a PasswordResetToken then emails the reset link.
// Always answered 200. Admins are not eligible for this public reset path.
public class ForgotPasswordRequest {

    // Customer email. Response is always 200 so callers cannot tell if the account exists.
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
