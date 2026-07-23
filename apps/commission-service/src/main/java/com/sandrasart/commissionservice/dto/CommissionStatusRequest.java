package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Admin status change with customer message in one email
public class CommissionStatusRequest {

    // Accept maps to Accepted. Reject maps to Closed
    @NotBlank
    private String action;

    // Customer facing reply stored in admin_reply and emailed once
    @NotBlank
    @Size(max = 2000)
    private String message;

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
