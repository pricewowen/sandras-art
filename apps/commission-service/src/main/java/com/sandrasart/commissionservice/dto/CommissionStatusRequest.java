package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;

// DTO for admin status transition: Accept -> Accepted, Reject -> Expired
public class CommissionStatusRequest {

    // Expected values: "Accept" or "Reject"
    @NotBlank
    private String action;

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
}
