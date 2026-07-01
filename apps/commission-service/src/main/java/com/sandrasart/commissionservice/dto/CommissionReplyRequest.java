package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;

// DTO for admin reply to a commission request — persists reply and emails customer
public class CommissionReplyRequest {

    @NotBlank
    private String message;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
