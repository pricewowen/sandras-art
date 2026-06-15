package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "commissions")
// JPA entity representing a custom artwork commission request in the database
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long customerId;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false, length = 100)
    private String medium;

    @Column(length = 100)
    private String dimensions;

    @Column(length = 50)
    private String budgetRange;

    @Column(length = 100)
    private String timeline;

    @Column(length = 20)
    private String status = "pending";

    @Column(updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    private LocalDateTime dateUpdated = LocalDateTime.now();

    // Returns the commission ID
    public Long getId() { return id; }
    // Returns the customer ID associated with this commission
    public Long getCustomerId() { return customerId; }
    // Returns the commission description
    public String getDescription() { return description; }
    // Returns the requested medium
    public String getMedium() { return medium; }
    // Returns the requested dimensions
    public String getDimensions() { return dimensions; }
    // Returns the budget range
    public String getBudgetRange() { return budgetRange; }
    // Returns the desired timeline
    public String getTimeline() { return timeline; }
    // Returns the current status of the commission
    public String getStatus() { return status; }
    // Returns the date the commission was created
    public LocalDateTime getDateCreated() { return dateCreated; }
    // Returns the date the commission was last updated
    public LocalDateTime getDateUpdated() { return dateUpdated; }

    // Sets the commission ID
    public void setId(Long id) { this.id = id; }
    // Sets the customer ID
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    // Sets the commission description
    public void setDescription(String description) { this.description = description; }
    // Sets the requested medium
    public void setMedium(String medium) { this.medium = medium; }
    // Sets the requested dimensions
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    // Sets the budget range
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    // Sets the desired timeline
    public void setTimeline(String timeline) { this.timeline = timeline; }
    // Sets the commission status
    public void setStatus(String status) { this.status = status; }
    // Sets the date the commission was created
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    // Sets the date the commission was last updated
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
}
