package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class CommissionRequest {
    @NotBlank private String name;
    @NotBlank @Email private String email;
    private String phone;
    @NotBlank private String commissionType;
    private String dimensions;
    private String styleNotes;
    private String timeline;
    private BigDecimal budget;

    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCommissionType() { return commissionType; }
    public String getDimensions() { return dimensions; }
    public String getStyleNotes() { return styleNotes; }
    public String getTimeline() { return timeline; }
    public BigDecimal getBudget() { return budget; }

    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCommissionType(String commissionType) { this.commissionType = commissionType; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setStyleNotes(String styleNotes) { this.styleNotes = styleNotes; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
    public void setBudget(BigDecimal budget) { this.budget = budget; }
}