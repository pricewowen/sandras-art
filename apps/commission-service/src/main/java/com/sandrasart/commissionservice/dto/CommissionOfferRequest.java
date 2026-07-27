package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Admin send-offer body with exact CAD price and customer message.
// Used by POST /commissions/{id}/offer then emailed on the offer hop.
public class CommissionOfferRequest {

    // Exact CAD amount the customer must pay before work starts.
    @NotNull
    @DecimalMin(value = "0.01", inclusive = true, message = "Offer amount must be greater than zero")
    private BigDecimal amount;

    // Customer facing note stored in admin_reply and included in the offer email.
    @NotBlank
    @Size(max = 2000)
    private String message;

    // Required when claiming an unassigned request on first offer.
    @Size(max = 100)
    private String adminFirstName;

    // Required with first name on claim. Displayed in customer emails later.
    @Size(max = 100)
    private String adminLastName;

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getAdminFirstName() { return adminFirstName; }
    public void setAdminFirstName(String adminFirstName) { this.adminFirstName = adminFirstName; }

    public String getAdminLastName() { return adminLastName; }
    public void setAdminLastName(String adminLastName) { this.adminLastName = adminLastName; }
}
