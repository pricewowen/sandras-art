package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.NotBlank;

public class AIDescribeRequest {
    @NotBlank
    private String title;
    private String medium;
    private String dimensions;
    private String category;

    public String getTitle() { return title; }
    public String getMedium() { return medium; }
    public String getDimensions() { return dimensions; }
    public String getCategory() { return category; }
    public void setTitle(String title) { this.title = title; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setCategory(String category) { this.category = category; }
}