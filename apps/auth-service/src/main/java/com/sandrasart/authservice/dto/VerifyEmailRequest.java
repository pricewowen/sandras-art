package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/verify-email.
// On success the customer becomes emailVerified, then a CUSTOMER JWT is returned.
// Idempotent when the link was already used and the account is already verified.
public class VerifyEmailRequest {

    // UUID from the signup verification email link. Marks EmailVerificationToken used.
    @NotBlank
    @Size(max = 255)
    private String token;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
