package com.sandrasart.authservice.dto;

import com.sandrasart.common.PersonNames;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Partial update for PATCH /admin/customers/{id}. ADMIN or SUPER_ADMIN.
// Null fields mean leave the stored value unchanged. Enabled false blocks customer login next.
public class UpdateCustomerAdminRequest {

    // Soft enable or disable. Live JwtAuthFilter and internal account-status honor this flag.
    private Boolean enabled;

    // Optional email verification flag. Null leaves the stored value unchanged.
    // Login still requires enabled + verified. Admin verify does not resend welcome mail.
    private Boolean emailVerified;

    // Optional given name. Blank values are ignored by CustomerService.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Optional family name. Blank values are ignored by CustomerService.
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Optional contact phone for commission and shop drop-off prefill.
    @Size(max = 20)
    private String phone;

    // Optional address line 1 for drop-off prefill.
    @Size(max = 200)
    private String addressLine1;

    // Optional address line 2 for drop-off prefill.
    @Size(max = 200)
    private String addressLine2;

    public Boolean getEnabled() { return enabled; }
    public Boolean getEmailVerified() { return emailVerified; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }

    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public void setEmailVerified(Boolean emailVerified) { this.emailVerified = emailVerified; }
    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
}
