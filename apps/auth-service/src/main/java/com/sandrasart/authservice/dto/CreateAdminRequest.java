package com.sandrasart.authservice.dto;

import com.sandrasart.common.Emails;
import com.sandrasart.common.PersonNames;
import com.sandrasart.common.ValidSandrasEmail;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for POST /admin/users. SUPER_ADMIN only.
// AdminService creates the staff row with a BCrypt password. No signup verification email for admins.
// Role field in the body is ignored. Desk always creates ADMIN staff only.
public class CreateAdminRequest {

    // Staff given name. Trimmed then stored on the admin row.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Staff family name. Trimmed then stored on the admin row.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Must not already exist on an admin or customer row. Becomes JWT subject on login.
    @ValidSandrasEmail
    @NotBlank
    @Size(max = Emails.MAX_LENGTH)
    private String email;

    // Plain password. Stored as BCrypt hash in AdminService. Never returned in responses.
    @NotBlank
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    // Required staff contact phone. Stored on the admin profile.
    @NotBlank
    @Size(max = 20)
    private String phone;

    // Ignored by AdminService.create. Desk always creates ADMIN staff only.
    private String role = "ADMIN";

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }

    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setEmail(String email) { this.email = Emails.normalize(email); }
    public void setPassword(String password) { this.password = password; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(String role) { this.role = role; }
}
