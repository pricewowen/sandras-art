package com.sandrasart.authservice.dto;

import com.sandrasart.common.Emails;
import com.sandrasart.common.ValidSandrasEmail;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/login.
// AuthController normalizes email, then checks admin then customer, then issues a JWT.
// Disabled accounts and unverified customers never receive a token.
public class LoginRequest {

    // Admin or customer email. Normalized lowercase on set before DB lookup.
    @ValidSandrasEmail
    @NotBlank
    @Size(max = Emails.MAX_LENGTH)
    private String email;

    // Plain password. Compared with BCrypt hash, then discarded. Never stored.
    @NotBlank
    @Size(max = 72)
    private String password;

    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public void setEmail(String email) { this.email = Emails.normalize(email); }
    public void setPassword(String password) { this.password = password; }
}
