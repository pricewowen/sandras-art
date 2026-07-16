package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// DTO for incoming commission form submission — sizes match commission_requests columns.
public class CommissionRequest {

    @NotBlank
    @Size(max = 50)
    private String firstName;

    @NotBlank
    @Size(max = 50)
    private String lastName;

    @Email
    @NotBlank
    @Size(max = 254)
    private String email;

    @Size(max = 20)
    private String phone;

    @NotBlank
    @Size(max = 100)
    private String city;

    @NotBlank
    @Size(max = 100)
    private String province;

    @NotBlank
    @Size(max = 100)
    private String pieceType;

    @Size(max = 100)
    private String dimensions;

    @Size(max = 2000)
    private String colorPreferences;

    @Size(max = 2000)
    private String stylePreferences;

    @NotBlank
    @Size(max = 100)
    private String timeline;

    @Size(max = 50)
    private String budgetRange;

    @NotBlank
    @Size(max = 2000)
    private String description;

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
}
