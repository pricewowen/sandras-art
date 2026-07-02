package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// DTO for incoming commission form submission (contact + work details from wireframe)
public class CommissionRequest {

    // Contact information
    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String phone;

    @NotBlank
    private String city;

    // Work details
    @NotBlank
    private String pieceType;

    @NotBlank
    private String dimensions;

    private String colorPreferences;

    private String stylePreferences;

    @NotBlank
    private String timeline;

    private String budgetRange;

    @NotBlank
    private String description;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getPieceType() { return pieceType; }
    public String getDimensions() { return dimensions; }
    public String getColorPreferences() { return colorPreferences; }
    public String getStylePreferences() { return stylePreferences; }
    public String getTimeline() { return timeline; }
    public String getBudgetRange() { return budgetRange; }
    public String getDescription() { return description; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCity(String city) { this.city = city; }
    public void setPieceType(String pieceType) { this.pieceType = pieceType; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setColorPreferences(String colorPreferences) { this.colorPreferences = colorPreferences; }
    public void setStylePreferences(String stylePreferences) { this.stylePreferences = stylePreferences; }
    public void setTimeline(String timeline) { this.timeline = timeline; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }
    public void setDescription(String description) { this.description = description; }
}
