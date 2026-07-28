package com.sandrasart.authservice.dto;

import com.sandrasart.common.PersonNames;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for POST /auth/register. Customer self-signup only.
// Controller saves the customer, then emails a verification link. No JWT until verify succeeds.
// Email must be unique across both admin and customer tables.
public class RegisterRequest {

    // Strong password rules shared with reset and change password DTOs.
    public static final String PASSWORD_PATTERN =
            "^(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$";
    // Validation message reused by reset, change, and admin create password fields.
    public static final String PASSWORD_MESSAGE =
            "Password must be 8–72 characters and include a capital letter, a number, and a symbol";

    // Customer given name. Trimmed then stored on the new customer row.
    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Customer family name. Trimmed then stored on the new customer row.
    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Must be unique across admin and customer tables. Becomes login subject after verify.
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    // Plain password. Encoded with BCrypt before save. Never kept as plain text.
    @NotBlank
    @Size(min = 8, max = 72, message = PASSWORD_MESSAGE)
    @Pattern(regexp = PASSWORD_PATTERN, message = PASSWORD_MESSAGE)
    private String password;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }

    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}
