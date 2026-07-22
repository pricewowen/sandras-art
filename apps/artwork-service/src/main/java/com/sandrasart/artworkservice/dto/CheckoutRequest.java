package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

// DTO for initiating a Stripe checkout session for an available artwork
public class CheckoutRequest {

    // Customer email for receipt delivery
    @Email
    @Size(max = 254)
    private String customerEmail;

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
}
