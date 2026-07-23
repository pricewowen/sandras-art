package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Admin send-offer body with exact CAD price and customer message.
public class CommissionOfferRequest {

    @NotNull
    @DecimalMin(value = "0.01", inclusive = true, message = "Offer amount must be greater than zero")
    private BigDecimal amount;

    @NotBlank
    @Size(max = 2000)
    private String message;

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
