package com.sandrasart.orderservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

// JPA entity for a shop piece purchase (not a commission request).
// Rows are created by artwork-service via POST /orders/internal after Stripe payment.
@Entity
@Table(name = "shop_orders")
public class ShopOrder {

    // Internal primary key. Prefer publicCode in customer-facing URLs.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Customer-facing order number (SO + hex, Sandra Order). Used in account URLs and labels.
    @Column(name = "public_code", nullable = false, length = 16, unique = true)
    private String publicCode;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Buyer email from webhook body on internal create.
    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 20)
    private String phone;

    // pickup or dropoff, normalized to lowercase in OrderService.
    @Column(name = "fulfillment_method", length = 20)
    private String fulfillmentMethod;

    // Street address for dropoff only. Cleared on pickup.
    @Column(name = "address_line1", length = 200)
    private String addressLine1;

    @Column(name = "address_line2", length = 200)
    private String addressLine2;

    @Column(name = "fulfillment_notes", length = 500)
    private String fulfillmentNotes;

    // Soft reference to artwork-service catalog (no cross-DB FK).
    // Used for idempotent create when webhook retries after Stripe payment.
    @Column(name = "artwork_id", nullable = false)
    private Long artworkId;

    @Column(name = "artwork_title", nullable = false, length = 150)
    private String artworkTitle;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    // Pending, Preparing, Ready, Completed, or Cancelled.
    // Set to Pending on create, changed only via admin PATCH /orders/{id}/status.
    @Column(nullable = false, length = 20)
    private String status = "Pending";

    // Set when payment is recorded (Stripe webhook / internal create). Seeds backfill from date_created.
    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    // Guest email-link secret for status without JWT. Never serialized.
    @JsonIgnore
    @Column(name = "access_token", length = 64)
    private String accessToken;

    @JsonIgnore
    @Column(name = "access_token_expires_at")
    private LocalDateTime accessTokenExpiresAt;

    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    // Bumped on every admin status update.
    @Column(name = "date_updated")
    private LocalDateTime dateUpdated = LocalDateTime.now();

    // Staff claim snapshot. Null until first admin status update.
    @Column(name = "assigned_admin_email", length = 254)
    private String assignedAdminEmail;

    // Display name shown as studio contact in status emails.
    @Column(name = "assigned_admin_first_name", length = 100)
    private String assignedAdminFirstName;

    @Column(name = "assigned_admin_last_name", length = 100)
    private String assignedAdminLastName;

    // When the order was first claimed by an admin.
    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    public Long getId() { return id; }
    public String getPublicCode() { return publicCode; }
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
    public String getStatus() { return status; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public String getAccessToken() { return accessToken; }
    public LocalDateTime getAccessTokenExpiresAt() { return accessTokenExpiresAt; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }
    public String getAssignedAdminEmail() { return assignedAdminEmail; }
    public String getAssignedAdminFirstName() { return assignedAdminFirstName; }
    public String getAssignedAdminLastName() { return assignedAdminLastName; }
    public LocalDateTime getAssignedAt() { return assignedAt; }

    public void setId(Long id) { this.id = id; }
    public void setPublicCode(String publicCode) { this.publicCode = publicCode; }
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
    public void setStatus(String status) { this.status = status; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public void setAccessTokenExpiresAt(LocalDateTime accessTokenExpiresAt) {
        this.accessTokenExpiresAt = accessTokenExpiresAt;
    }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
    public void setAssignedAdminEmail(String assignedAdminEmail) {
        this.assignedAdminEmail = assignedAdminEmail;
    }
    public void setAssignedAdminFirstName(String assignedAdminFirstName) {
        this.assignedAdminFirstName = assignedAdminFirstName;
    }
    public void setAssignedAdminLastName(String assignedAdminLastName) {
        this.assignedAdminLastName = assignedAdminLastName;
    }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
}
