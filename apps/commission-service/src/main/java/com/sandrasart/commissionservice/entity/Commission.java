package com.sandrasart.commissionservice.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// JPA row for commission_requests table.
// Holds the request brief, offer, claim, payment markers, and guest tokens.
@Entity
@Table(name = "commission_requests")
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Customer-facing request number (SR + hex, Sandra Request). Used in account URLs and labels.
    @Column(name = "public_code", nullable = false, length = 16, unique = true)
    private String publicCode;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(nullable = false, length = 254)
    private String email;

    // Optional phone from the public create form.
    @Column(length = 20)
    private String phone;

    // pickup or dropoff in Calgary area.
    @Column(name = "fulfillment_method", length = 20)
    private String fulfillmentMethod;

    // Required when fulfillment is dropoff.
    @Column(name = "address_line1", length = 200)
    private String addressLine1;

    @Column(name = "address_line2", length = 200)
    private String addressLine2;

    @Column(name = "fulfillment_notes", length = 500)
    private String fulfillmentNotes;

    @Column(name = "piece_type", nullable = false, length = 100)
    private String pieceType;

    // Cached display string like 24 x 36 in or diameter form.
    @Column(length = 100)
    private String dimensions;

    // rectangle or circle.
    @Column(length = 20)
    private String shape;

    @Column(length = 10)
    private String width;

    @Column(length = 10)
    private String height;

    @Column(length = 10)
    private String diameter;

    // in, cm, or ft.
    @Column(name = "dim_unit", length = 10)
    private String dimUnit;

    @Column(name = "color_preferences", length = 2000)
    private String colorPreferences;

    @Column(name = "style_preferences", length = 2000)
    private String stylePreferences;

    @Column(nullable = false, length = 100)
    private String timeline;

    @Column(name = "budget_range", length = 50)
    private String budgetRange;

    @Column(nullable = false, length = 2000)
    private String description;

    // New until offer or decline. Then Awaiting Payment, In Progress, or Closed.
    // Closed can reopen to New, or Awaiting Payment when an unpaid offer remains.
    @Column(nullable = false, length = 20)
    private String status = "New";

    // Latest Sandra message to customer from offer or decline.
    @Column(name = "admin_reply", length = 2000)
    private String adminReply;

    // Exact CAD offer from admin. Customer pays this full amount to start.
    @Column(name = "offer_amount", precision = 10, scale = 2)
    private java.math.BigDecimal offerAmount;

    // Timestamp of last sendOffer call.
    @Column(name = "offer_sent_at")
    private LocalDateTime offerSentAt;

    // Set when Stripe webhook or stub marks paid.
    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    // Stripe Checkout session id from webhook for audit.
    @Column(name = "stripe_checkout_session_id", length = 255)
    private String stripeCheckoutSessionId;

    // Set on create. Used for the 15 minute reference upload window.
    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    // Bumped on offer, decline, reopen, claim clear, and paid.
    @Column(name = "date_updated")
    private LocalDateTime dateUpdated = LocalDateTime.now();

    // Staff claim snapshot. Null until first offer or decline.
    @Column(name = "assigned_admin_email", length = 254)
    private String assignedAdminEmail;

    @Column(name = "assigned_admin_first_name", length = 100)
    private String assignedAdminFirstName;

    @Column(name = "assigned_admin_last_name", length = 100)
    private String assignedAdminLastName;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    // One time upload secret. Never serialized on GET responses.
    @JsonIgnore
    @Column(name = "upload_token", length = 64)
    private String uploadToken;

    // Guest email-link secret for track and pay without JWT. Never serialized.
    @JsonIgnore
    @Column(name = "access_token", length = 64)
    private String accessToken;

    // Guest link lifetime. Expired tokens look like missing (404).
    @JsonIgnore
    @Column(name = "access_token_expires_at")
    private LocalDateTime accessTokenExpiresAt;

    // Returned only on POST create so client can call the image upload route.
    @Transient
    @JsonProperty("uploadToken")
    private String uploadTokenForClient;

    // Reference photo rows loaded by service layer from commission_images.
    @Transient
    private List<CommissionImage> images = new ArrayList<>();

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
    public String getPieceType() { return pieceType; }
    public String getDimensions() { return dimensions; }
    public String getShape() { return shape; }
    public String getWidth() { return width; }
    public String getHeight() { return height; }
    public String getDiameter() { return diameter; }
    public String getDimUnit() { return dimUnit; }
    public String getColorPreferences() { return colorPreferences; }
    public String getStylePreferences() { return stylePreferences; }
    public String getTimeline() { return timeline; }
    public String getBudgetRange() { return budgetRange; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public String getAdminReply() { return adminReply; }
    public java.math.BigDecimal getOfferAmount() { return offerAmount; }
    public LocalDateTime getOfferSentAt() { return offerSentAt; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public String getStripeCheckoutSessionId() { return stripeCheckoutSessionId; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }
    public String getAssignedAdminEmail() { return assignedAdminEmail; }
    public String getAssignedAdminFirstName() { return assignedAdminFirstName; }
    public String getAssignedAdminLastName() { return assignedAdminLastName; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public String getUploadToken() { return uploadToken; }
    public String getAccessToken() { return accessToken; }
    public LocalDateTime getAccessTokenExpiresAt() { return accessTokenExpiresAt; }
    public String getUploadTokenForClient() { return uploadTokenForClient; }
    public List<CommissionImage> getImages() { return images; }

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
    public void setPieceType(String pieceType) { this.pieceType = pieceType; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setShape(String shape) { this.shape = shape; }
    public void setWidth(String width) { this.width = width; }
    public void setHeight(String height) { this.height = height; }
    public void setDiameter(String diameter) { this.diameter = diameter; }
    public void setDimUnit(String dimUnit) { this.dimUnit = dimUnit; }
    public void setColorPreferences(String colorPreferences) { this.colorPreferences = colorPreferences; }
    public void setStylePreferences(String stylePreferences) { this.stylePreferences = stylePreferences; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    public void setDescription(String description) { this.description = description; }
    public void setStatus(String status) { this.status = status; }
    public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
    public void setOfferAmount(java.math.BigDecimal offerAmount) { this.offerAmount = offerAmount; }
    public void setOfferSentAt(LocalDateTime offerSentAt) { this.offerSentAt = offerSentAt; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    public void setStripeCheckoutSessionId(String stripeCheckoutSessionId) {
        this.stripeCheckoutSessionId = stripeCheckoutSessionId;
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
    public void setUploadToken(String uploadToken) { this.uploadToken = uploadToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public void setAccessTokenExpiresAt(LocalDateTime accessTokenExpiresAt) {
        this.accessTokenExpiresAt = accessTokenExpiresAt;
    }
    public void setUploadTokenForClient(String uploadTokenForClient) {
        this.uploadTokenForClient = uploadTokenForClient;
    }
    public void setImages(List<CommissionImage> images) {
        this.images = images != null ? images : new ArrayList<>();
    }
}
