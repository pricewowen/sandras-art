package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/resend-verification.
// When an unverified customer matches, a new EmailVerificationToken is emailed.
// Always answered 200 so callers cannot tell if the email exists or is already verified.
public class ResendVerificationRequest {

    // Public resend always answered 200 to avoid email enumeration.
    @NotBlank
    @Email
    @Size(max = 254)
    private String email;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
