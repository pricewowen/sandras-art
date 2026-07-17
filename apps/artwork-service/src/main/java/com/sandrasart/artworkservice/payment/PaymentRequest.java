package com.sandrasart.artworkservice.payment;

import java.math.BigDecimal;

// DTO representing a payment initiation request for shop checkout or commission deposit
public class PaymentRequest {

    // Unique reference for the payment (artworkId or commissionId)
    private String referenceId;

    // Type of payment: SHOP or COMMISSION
    private String paymentType;

    // Amount to charge the customer in CAD
    private BigDecimal amount;

    // Human-readable description shown on the payment page
    private String description;

    // Customer email for receipt delivery
    private String customerEmail;

    public PaymentRequest() {}

    public PaymentRequest(String referenceId, String paymentType, BigDecimal amount,
                          String description, String customerEmail) {
        this.referenceId = referenceId;
        this.paymentType = paymentType;
        this.amount = amount;
        this.description = description;
        this.customerEmail = customerEmail;
    }

    public String getReferenceId() { return referenceId; }
    public String getPaymentType() { return paymentType; }
    public BigDecimal getAmount() { return amount; }
    public String getDescription() { return description; }
    public String getCustomerEmail() { return customerEmail; }

    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setDescription(String description) { this.description = description; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
}
