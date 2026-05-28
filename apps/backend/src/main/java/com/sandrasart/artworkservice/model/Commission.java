package com.sandrasart.artworkservice.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "commissions")
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String email;

    private String phone;

    @Column(name = "commission_type")
    private String commissionType;

    private String dimensions;

    @Column(name = "style_notes")
    private String styleNotes;

    private LocalDate timeline;
    private BigDecimal budget;

    private String status = "received";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCommissionType() { return commissionType; }
    public String getDimensions() { return dimensions; }
    public String getStyleNotes() { return styleNotes; }
    public LocalDate getTimeline() { return timeline; }
    public BigDecimal getBudget() { return budget; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCommissionType(String commissionType) { this.commissionType = commissionType; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setStyleNotes(String styleNotes) { this.styleNotes = styleNotes; }
    public void setTimeline(LocalDate timeline) { this.timeline = timeline; }
    public void setBudget(BigDecimal budget) { this.budget = budget; }
    public void setStatus(String status) { this.status = status; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}