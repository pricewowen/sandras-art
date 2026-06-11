package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// DTO for the admin login request carrying email and password credentials
public class LoginRequest {

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String password;

    // Returns the login email
    public String getEmail() { return email; }
    // Returns the login password
    public String getPassword() { return password; }
    // Sets the login email
    public void setEmail(String email) { this.email = email; }
    // Sets the login password
    public void setPassword(String password) { this.password = password; }
}
