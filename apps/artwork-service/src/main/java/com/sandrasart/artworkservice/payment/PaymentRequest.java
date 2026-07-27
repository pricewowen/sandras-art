package com.sandrasart.artworkservice.payment;

import java.math.BigDecimal;

// Checkout payload from ArtworkController into PaymentPort.
// After Stripe payment, the webhook reads the same fields back from session metadata.
public class PaymentRequest {

    // Artwork id as string. Becomes Stripe metadata artworkId for webhook lookup.
    private String referenceId;

    // SHOP for catalog purchases.
    private String paymentType;

    // Charge amount in CAD copied into Stripe line item and metadata.
    private BigDecimal amount;

    // Artwork title shown on Stripe checkout and stored in metadata.
    private String description;

    // Buyer email for Stripe receipt and order-service create.
    private String customerEmail;

    // Buyer identity fields echoed into Stripe metadata for webhook order hop.
    private String firstName;
    private String lastName;
    private String phone;

    // Fulfillment choice and address copied into metadata for order-service.
    private String fulfillmentMethod;
    private String addressLine1;
    private String addressLine2;
    private String fulfillmentNotes;

    public PaymentRequest() {}

    // Core fields used for every checkout. Fulfillment setters are applied after construction.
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
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getFulfillmentMethod() { return fulfillmentMethod; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getFulfillmentNotes() { return fulfillmentNotes; }

    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public void setDescription(String description) { this.description = description; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setFulfillmentMethod(String fulfillmentMethod) { this.fulfillmentMethod = fulfillmentMethod; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setFulfillmentNotes(String fulfillmentNotes) { this.fulfillmentNotes = fulfillmentNotes; }
}
