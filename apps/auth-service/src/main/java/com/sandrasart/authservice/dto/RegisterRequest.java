package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/register, customer self-signup only
public class RegisterRequest {

    // Letters, spaces, hyphens, apostrophes allowed in names
    public static final String NAME_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";

    // Strong password rules shared with reset and change password DTOs
    public static final String PASSWORD_PATTERN =
            "^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$";
    public static final String PASSWORD_MESSAGE =
            "Password must be 8–72 characters and include a capital letter, a number, and a symbol";

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Must be unique across admin and customer tables
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    // Stored as BCrypt hash, never plain text
    @NotBlank
    @Size(min = 8, max = 72, message = PASSWORD_MESSAGE)
    @Pattern(regexp = PASSWORD_PATTERN, message = PASSWORD_MESSAGE)
    private String password;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}
