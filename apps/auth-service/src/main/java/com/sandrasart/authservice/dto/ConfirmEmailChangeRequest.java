package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/confirm-email-change. Public route, no JWT required.
// Loads EmailChangeToken, then updates admin or customer email, then may return a fresh JWT.
// Security notice is also sent to the old inbox after a successful change.
public class ConfirmEmailChangeRequest {

    // UUID from the confirm link sent to the new inbox. Marks the change token used.
    @NotBlank
    @Size(max = 255)
    private String token;

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
}
