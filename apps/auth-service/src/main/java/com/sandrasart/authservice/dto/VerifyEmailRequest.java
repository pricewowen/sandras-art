package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/verify-email
public class VerifyEmailRequest {

    // UUID from signup verification email link
    @NotBlank
    @Size(max = 255)
    private String token;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
