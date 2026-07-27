package com.sandrasart.orderservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Request body for POST /orders/internal
// Sizes match shop_orders columns
// Built by artwork-service after Stripe payment succeeds
public class OrderCreateRequest {

    // Letters with optional spaces, hyphens, or apostrophes between parts
    public static final String NAME_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";
    // Case-insensitive pickup or dropoff only
    public static final String FULFILLMENT_PATTERN = "^(?i)(pickup|dropoff)$";

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Required on internal webhook create from artwork-service
    @NotBlank
    @Email
    @Size(max = 254)
    private String email;

    @Size(max = 20)
    private String phone;

    // Optional. When set, must be pickup or dropoff
    @Size(max = 20)
    @Pattern(regexp = "^$|" + FULFILLMENT_PATTERN, message = "Fulfillment must be pickup or dropoff")
    private String fulfillmentMethod;

    // Required when fulfillmentMethod is dropoff, validated in OrderService
    @Size(max = 200)
    private String addressLine1;

    @Size(max = 200)
    private String addressLine2;

    @Size(max = 500)
    private String fulfillmentNotes;

    // Ties order to catalog item, drives webhook idempotency lookup
    @NotNull
    private Long artworkId;

    // Snapshot title at purchase time so inbox stays readable if catalog changes
    @NotBlank
    @Size(max = 150)
    private String artworkTitle;

    // Paid amount from Stripe checkout, CAD dollars
    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal totalAmount;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getFulfillmentMethod() { return fulfillmentMethod; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getFulfillmentNotes() { return fulfillmentNotes; }
    public Long getArtworkId() { return artworkId; }
    public String getArtworkTitle() { return artworkTitle; }
    public BigDecimal getTotalAmount() { return totalAmount; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setFulfillmentMethod(String fulfillmentMethod) { this.fulfillmentMethod = fulfillmentMethod; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setFulfillmentNotes(String fulfillmentNotes) { this.fulfillmentNotes = fulfillmentNotes; }
    public void setArtworkId(Long artworkId) { this.artworkId = artworkId; }
    public void setArtworkTitle(String artworkTitle) { this.artworkTitle = artworkTitle; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
}
