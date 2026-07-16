package com.sandrasart.artworkservice.dto;

import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

// Holds the incoming form fields for creating a new artwork.
// Field names here match the multipart form keys the frontend/Postman will send.
public class ArtworkCreateRequest {
    @NotBlank(message = "Title is required")
    private String title;

    private String type;        // maps to "category" in the Artwork entity
    private String width;
    private String height;      // width + height combined into "dimensions"
    private String style;
    private String status;

    @NotBlank(message = "Medium is required")
    private String medium;
    private String description; // optional

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Price must be zero or greater")
    private BigDecimal price;
    private MultipartFile[] images;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getWidth() { return width; }
    public void setWidth(String width) { this.width = width; }
    public String getHeight() { return height; }
    public void setHeight(String height) { this.height = height; }
    public String getStyle() { return style; }
    public void setStyle(String style) { this.style = style; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getMedium() { return medium; }
    public void setMedium(String medium) { this.medium = medium; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public MultipartFile[] getImages() { return images; }
    public void setImages(MultipartFile[] images) { this.images = images; }
}