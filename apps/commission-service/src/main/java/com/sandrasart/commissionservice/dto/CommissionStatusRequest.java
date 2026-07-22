package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// DTO for admin status transition: Accept -> Accepted, Reject -> Closed
public class CommissionStatusRequest {

    // Expected values: "Accept" or "Reject"
    @NotBlank
    private String action;

    /** Customer-facing reply sent with the Accept/Reject decision (one email). */
    @NotBlank
    @Size(max = 2000)
    private String message;

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
