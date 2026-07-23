package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for PATCH /auth/me, profile fields only, never email
public class UpdateProfileRequest {

    // Optional partial update, null means leave unchanged
    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Required non-empty when admin updates phone
    @Size(max = 20)
    private String phone;

    // Customer only, optional address prefill fields
    @Size(max = 200)
    private String addressLine1;

    @Size(max = 200)
    private String addressLine2;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
}
