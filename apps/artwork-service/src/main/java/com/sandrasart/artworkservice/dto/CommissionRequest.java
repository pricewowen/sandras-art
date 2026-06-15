package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

// DTO for submitting a new custom artwork commission request
public class CommissionRequest {
    @NotNull  private Long customerId;
    @NotBlank private String description;
    @NotBlank private String medium;
    private String dimensions;
    private String budgetRange;
    private String timeline;

    // Returns the customer ID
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
}
