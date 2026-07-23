package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Admin reply body. Max length matches admin_reply column
public class CommissionReplyRequest {

    @NotBlank
    @Size(max = 2000)
    private String message;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
