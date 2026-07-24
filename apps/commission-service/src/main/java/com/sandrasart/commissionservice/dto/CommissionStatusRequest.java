package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Admin decline body. Reject closes the request and emails the customer once.
public class CommissionStatusRequest {

    // Reject maps to Closed. Accept was replaced by POST /offer plus customer payment.
    @NotBlank
    private String action;

    // Customer facing reply stored in admin_reply and emailed on the decline hop.
    @NotBlank
    @Size(max = 2000)
    private String message;

    // Required when claiming an unassigned request on first decline.
    @Size(max = 100)
    private String adminFirstName;

    // Required with first name on claim. Displayed in customer emails later.
    @Size(max = 100)
    private String adminLastName;

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getAdminFirstName() { return adminFirstName; }
    public void setAdminFirstName(String adminFirstName) { this.adminFirstName = adminFirstName; }

    public String getAdminLastName() { return adminLastName; }
    public void setAdminLastName(String adminLastName) { this.adminLastName = adminLastName; }
}
