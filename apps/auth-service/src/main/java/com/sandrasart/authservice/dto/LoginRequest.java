package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/login
public class LoginRequest {

    // Admin or customer email, normalized in controller
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    // Plain password, compared with BCrypt hash in controller
    @NotBlank
    @Size(max = 72)
    private String password;

    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}
