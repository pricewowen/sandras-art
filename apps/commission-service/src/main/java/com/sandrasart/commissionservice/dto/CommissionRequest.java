package com.sandrasart.commissionservice.dto;

import com.sandrasart.common.Emails;
import com.sandrasart.common.PersonNames;
import com.sandrasart.common.ValidSandrasEmail;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Incoming public create body. Field sizes match commission_requests columns.
// Goes to CommissionService.submit, then DB save, then admin and customer emails.
public class CommissionRequest {

    // pickup or dropoff only, case insensitive.
    public static final String FULFILLMENT_PATTERN = "^(?i)(pickup|dropoff)$";

    // Customer given name. Normalized on set. Letters with optional space, hyphen, or apostrophe.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Customer family name. Normalized on set.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Overwritten from JWT subject when a customer is authenticated on submit.
    @ValidSandrasEmail
    @NotBlank
    @Size(max = Emails.MAX_LENGTH)
    private String email;

    // Optional contact phone stored on the request row for Sandra.
    @Size(max = 20)
    private String phone;

    // Calgary pickup or dropoff. Address required only for dropoff in the service layer.
    @NotBlank
    @Size(max = 20)
    @Pattern(regexp = FULFILLMENT_PATTERN, message = "Fulfillment must be pickup or dropoff")
    private String fulfillmentMethod;

    // Required in service layer when fulfillment is dropoff.
    @Size(max = 200)
    private String addressLine1;

    @Size(max = 200)
    private String addressLine2;

    @Size(max = 500)
    private String fulfillmentNotes;

    @NotBlank
    @Size(max = 100)
    private String pieceType;

    @NotBlank
    @Size(max = 20)
    @Pattern(regexp = "^(?i)(rectangle|circle)$", message = "Shape must be rectangle or circle")
    private String shape;

    // Used for rectangle. Cleared for circle in applyDimensions.
    @Size(max = 10)
    private String width;

    @Size(max = 10)
    private String height;

    // Used for circle. Cleared for rectangle in applyDimensions.
    @Size(max = 10)
    private String diameter;

    @NotBlank
    @Size(max = 10)
    @Pattern(regexp = "^(?i)(in|cm|ft)$", message = "Unit must be in, cm, or ft")
    private String dimUnit;

    @Size(max = 2000)
    private String colorPreferences;

    @Size(max = 2000)
    private String stylePreferences;

    @NotBlank
    @Size(max = 100)
    private String timeline;

    @NotBlank
    @Size(max = 50)
    private String budgetRange;

    // Brief body. Min length keeps spam short forms out.
    @NotBlank
    @Size(min = 20, max = 2000)
    private String description;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getFulfillmentMethod() { return fulfillmentMethod; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getFulfillmentNotes() { return fulfillmentNotes; }
    public String getPieceType() { return pieceType; }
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

    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }
    public void setEmail(String email) { this.email = Emails.normalize(email); }
    public void setPhone(String phone) { this.phone = phone; }
    public void setFulfillmentMethod(String fulfillmentMethod) { this.fulfillmentMethod = fulfillmentMethod; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setFulfillmentNotes(String fulfillmentNotes) { this.fulfillmentNotes = fulfillmentNotes; }
    public void setPieceType(String pieceType) { this.pieceType = pieceType; }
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
}
