package com.sandrasart.commissionservice.payment;

import java.math.BigDecimal;

// Checkout payload into PaymentPort for commission acceptance payment.
// Built in CommissionService.checkoutCommission before the Stripe hop.
public class PaymentRequest {

    // Commission id as string for Stripe metadata and webhook lookup.
    private String referenceId;
    // Customer facing SR… code used in success and cancel return URLs.
    private String publicCode;
    // Always COMMISSION so shop webhooks can ignore these sessions.
    private String paymentType = "COMMISSION";
    // Exact CAD offer amount charged on Checkout.
    private BigDecimal amount;
    // Line item name shown on the Stripe hosted page.
    private String description;
    // Prefills Stripe Checkout and rides in metadata.
    private String customerEmail;
    // Optional metadata for receipt context.
    private String firstName;
    // Optional metadata for receipt context.
    private String lastName;

    public PaymentRequest() {}

    public PaymentRequest(
            String referenceId,
            String publicCode,
            BigDecimal amount,
            String description,
            String customerEmail) {
        this.referenceId = referenceId;
        this.publicCode = publicCode;
        this.amount = amount;
        this.description = description;
        this.customerEmail = customerEmail;
    }

    public String getReferenceId() { return referenceId; }
    public String getPublicCode() { return publicCode; }
    public String getPaymentType() { return paymentType; }
    public BigDecimal getAmount() { return amount; }
    public String getDescription() { return description; }
    public String getCustomerEmail() { return customerEmail; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }

    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public void setPublicCode(String publicCode) { this.publicCode = publicCode; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setDescription(String description) { this.description = description; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
}
