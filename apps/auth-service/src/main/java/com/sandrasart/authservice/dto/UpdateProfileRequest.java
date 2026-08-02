package com.sandrasart.authservice.dto;

import com.sandrasart.common.PersonNames;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Request body for PATCH /auth/me. Profile fields only, never email.
// Email changes use the separate email-change flow so the new inbox must confirm.
// Null fields mean leave the stored value unchanged.
public class UpdateProfileRequest {

    // Optional partial update. Null means leave the stored first name unchanged.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Optional partial update. Null means leave the stored last name unchanged.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Contact phone. Required non-empty when an admin updates their own profile.
    @Size(max = 20)
    private String phone;

    // Customer only. Optional address line for commission and shop drop-off prefill.
    @Size(max = 200)
    private String addressLine1;

    // Customer only. Optional second address line for drop-off prefill.
    @Size(max = 200)
    private String addressLine2;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }

    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
}
