package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.NotBlank;

// Body for POST /admin/ai/describe. Admin form fields become the OpenRouter user prompt.
// Title is required. Medium, dimensions, category, and listingType fill in when blank.
public class AIDescribeRequest {

    // Artwork title already typed in the admin create or edit form.
    @NotBlank
    private String title;

    // Optional medium label passed into the prompt for a better draft.
    private String medium;

    // Optional dimensions string. Often the display string from the form.
    private String dimensions;

    // Optional category such as wall-art or table from an earlier categorize draft.
    private String category;

    // shop or portfolio. Portfolio copy must not sound like a purchase pitch.
    private String listingType;

    public String getTitle() { return title; }
    public String getMedium() { return medium; }
    public String getDimensions() { return dimensions; }
    public String getCategory() { return category; }
    public String getListingType() { return listingType; }
    public void setTitle(String title) { this.title = title; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setCategory(String category) { this.category = category; }
    public void setListingType(String listingType) { this.listingType = listingType; }
}
