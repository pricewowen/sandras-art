package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.Size;

// Admin reopen body. Names are required only when claiming an unassigned Closed row.
public class CommissionReopenRequest {

    // Required when claiming an unassigned request on first reopen.
    @Size(max = 100)
    private String adminFirstName;

    // Required with first name on claim. Displayed in customer emails later.
    @Size(max = 100)
    private String adminLastName;

    public String getAdminFirstName() { return adminFirstName; }
    public void setAdminFirstName(String adminFirstName) { this.adminFirstName = adminFirstName; }

    public String getAdminLastName() { return adminLastName; }
    public void setAdminLastName(String adminLastName) { this.adminLastName = adminLastName; }
}
