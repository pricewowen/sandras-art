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

    private String fulfillmentMethod;
    private String addressLine1;
    private String addressLine2;
    private String fulfillmentNotes;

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
    public String getFulfillmentMethod() { return fulfillmentMethod; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getFulfillmentNotes() { return fulfillmentNotes; }

    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setDescription(String description) { this.description = description; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public void setFulfillmentMethod(String fulfillmentMethod) { this.fulfillmentMethod = fulfillmentMethod; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setFulfillmentNotes(String fulfillmentNotes) { this.fulfillmentNotes = fulfillmentNotes; }
}
