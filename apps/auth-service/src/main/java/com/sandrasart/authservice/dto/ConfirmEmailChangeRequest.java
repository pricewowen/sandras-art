package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/confirm-email-change, public route
public class ConfirmEmailChangeRequest {

    // UUID from confirm link sent to new inbox
    @NotBlank
    @Size(max = 255)
    private String token;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
