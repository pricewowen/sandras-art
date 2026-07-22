package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// DTO for customer self-registration via POST /auth/register
public class RegisterRequest {

    public static final String NAME_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    @NotBlank
    @Size(min = 8, max = 72, message = "Password must be 8–72 characters")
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
