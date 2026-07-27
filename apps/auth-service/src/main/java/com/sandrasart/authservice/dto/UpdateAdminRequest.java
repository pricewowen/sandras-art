package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Partial update for PATCH /admin/users/{id}. SUPER_ADMIN only.
public class UpdateAdminRequest {

    private Boolean enabled;

    @Size(max = 100)
    private String firstName;

    @Size(max = 100)
    private String lastName;

    @Size(max = 20)
    private String phone;

    @Size(min = 8, max = 72, message = RegisterRequest.PASSWORD_MESSAGE)
    @Pattern(regexp = RegisterRequest.PASSWORD_PATTERN, message = RegisterRequest.PASSWORD_MESSAGE)
    private String password;

    public Boolean getEnabled() { return enabled; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getPassword() { return password; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setPassword(String password) { this.password = password; }
}
