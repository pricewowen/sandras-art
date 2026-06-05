package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "commissions")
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

    public Long getId() { return id; }
    public Long getCustomerId() { return customerId; }
    public String getDescription() { return description; }
    public String getMedium() { return medium; }
    public String getDimensions() { return dimensions; }
    public String getBudgetRange() { return budgetRange; }
    public String getTimeline() { return timeline; }
    public String getStatus() { return status; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }

    public void setId(Long id) { this.id = id; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public void setDescription(String description) { this.description = description; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
    public void setStatus(String status) { this.status = status; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
}
