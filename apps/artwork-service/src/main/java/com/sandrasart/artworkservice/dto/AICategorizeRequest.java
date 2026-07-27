package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.NotBlank;

public class AICategorizeRequest {
    @NotBlank
    private String title;
    private String medium;
    private String dimensions;

    public String getTitle() { return title; }
    public String getMedium() { return medium; }
    public String getDimensions() { return dimensions; }
    public void setTitle(String title) { this.title = title; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
}