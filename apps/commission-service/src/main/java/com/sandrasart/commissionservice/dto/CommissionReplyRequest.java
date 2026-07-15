package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Admin reply — max matches admin_reply TEXT app limit (2000)
public class CommissionReplyRequest {

    @NotBlank
    @Size(max = 2000)
    private String message;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
