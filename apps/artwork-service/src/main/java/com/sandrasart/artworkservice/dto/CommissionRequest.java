package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CommissionRequest {
    @NotNull  private Long customerId;
    @NotBlank private String description;
    @NotBlank private String medium;
    private String dimensions;
    private String budgetRange;
    private String timeline;

    public Long getCustomerId() { return customerId; }
    public String getDescription() { return description; }
    public String getMedium() { return medium; }
    public String getDimensions() { return dimensions; }
    public String getBudgetRange() { return budgetRange; }
    public String getTimeline() { return timeline; }

    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public void setDescription(String description) { this.description = description; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
}
