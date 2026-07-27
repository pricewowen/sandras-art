package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/login.
// AuthController normalizes email, then checks admin then customer, then issues a JWT.
// Disabled accounts and unverified customers never receive a token.
public class LoginRequest {

    // Admin or customer email. Normalized lowercase in the controller before DB lookup.
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    // Plain password. Compared with BCrypt hash, then discarded. Never stored.
    @NotBlank
    @Size(max = 72)
    private String password;

    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}
