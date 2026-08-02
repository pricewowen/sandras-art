package com.sandrasart.authservice.dto;

import com.sandrasart.common.PersonNames;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Partial update for PATCH /admin/users/{id}. SUPER_ADMIN only.
// Null fields mean leave the stored value unchanged. Password when present becomes a new BCrypt hash.
public class UpdateAdminRequest {

    // Soft enable or disable. false blocks login and fails live account-status checks.
    private Boolean enabled;

    // Optional staff given name. Blank values are ignored by AdminService.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Optional staff family name. Blank values are ignored by AdminService.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Optional staff phone update.
    @Size(max = 20)
    private String phone;

    // Optional password reset from the desk. Re-hashed with BCrypt when non-blank.
    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    public Boolean getEnabled() { return enabled; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getPassword() { return password; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setPhone(String phone) { this.phone = phone; }
    public void setPassword(String password) { this.password = password; }
}
