package com.sandrasart.commissionservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// JPA entity representing a commission request with admin review fields
@Entity
@Table(name = "commission_requests")
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Contact fields — lengths match Flyway V8
    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(length = 100)
    private String province;

    // Work detail fields
    @Column(name = "piece_type", nullable = false, length = 100)
    private String pieceType;

    @Column(length = 100)
    private String dimensions;

    @Column(name = "color_preferences", columnDefinition = "TEXT")
    private String colorPreferences;

    @Column(name = "style_preferences", columnDefinition = "TEXT")
    private String stylePreferences;

    @Column(nullable = false, length = 100)
    private String timeline;

    @Column(name = "budget_range", length = 50)
    private String budgetRange;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    // Status: New | In Progress | Accepted | Closed
    @Column(nullable = false, length = 20)
    private String status = "New";

    // Admin reply text persisted for customer email and audit
    @Column(name = "admin_reply", columnDefinition = "TEXT")
    private String adminReply;

    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    @Column(name = "date_updated")
    private LocalDateTime dateUpdated = LocalDateTime.now();

    /** Reference photos (Azure references container). Loaded by service layer. */
    @Transient
    private List<CommissionImage> images = new ArrayList<>();

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getProvince() { return province; }
    public String getPieceType() { return pieceType; }
    public String getDimensions() { return dimensions; }
    public String getColorPreferences() { return colorPreferences; }
    public String getStylePreferences() { return stylePreferences; }
    public String getTimeline() { return timeline; }
    public String getBudgetRange() { return budgetRange; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public String getAdminReply() { return adminReply; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }
    public List<CommissionImage> getImages() { return images; }

    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCity(String city) { this.city = city; }
    public void setProvince(String province) { this.province = province; }
    public void setPieceType(String pieceType) { this.pieceType = pieceType; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setColorPreferences(String colorPreferences) { this.colorPreferences = colorPreferences; }
    public void setStylePreferences(String stylePreferences) { this.stylePreferences = stylePreferences; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    public void setDescription(String description) { this.description = description; }
    public void setStatus(String status) { this.status = status; }
    public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
    public void setImages(List<CommissionImage> images) {
        this.images = images != null ? images : new ArrayList<>();
    }
}
