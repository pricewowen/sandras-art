package com.sandrasart.artworkservice.dto;

// DTO for initiating a Stripe checkout session for an available artwork
public class CheckoutRequest {

    // Customer email for receipt delivery
    private String customerEmail;

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
}
