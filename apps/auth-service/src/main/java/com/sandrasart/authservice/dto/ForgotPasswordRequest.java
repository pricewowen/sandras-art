package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/forgot-password, email only
public class ForgotPasswordRequest {

    // Customer email, response always 200 regardless of match
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
