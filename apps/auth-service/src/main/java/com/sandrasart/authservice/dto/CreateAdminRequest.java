package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for POST /admin/users, SUPER_ADMIN only
public class CreateAdminRequest {

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Must not exist on admin or customer row
    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    // Stored as BCrypt hash in AdminService
    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    @NotBlank
    @Size(max = 20)
    private String phone;

    // Defaults to ADMIN when omitted
    private String role = "ADMIN";

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(String role) { this.role = role; }
}
