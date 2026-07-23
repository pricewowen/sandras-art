package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

// Multipart create/update fields. Sizes match artworks columns.
public class ArtworkCreateRequest {

    @NotBlank
    @Size(max = 150)
    private String title;

    @Size(max = 100)
    private String type; // maps to category

    /** rectangle or circle. Required. */
    @NotBlank
    @Size(max = 20)
    @Pattern(regexp = "^(?i)(rectangle|circle)$", message = "Shape must be rectangle or circle")
    private String shape;

    @Size(max = 10)
    private String width;

    @Size(max = 10)
    private String height;

    @Size(max = 10)
    private String diameter;

    /** in, cm, or ft. Required. */
    @NotBlank
    @Size(max = 10)
    @Pattern(regexp = "^(?i)(in|cm|ft)$", message = "Unit must be in, cm, or ft")
    private String dimUnit;

    @Size(max = 100)
    private String style;

    @Size(max = 20)
    private String status;

    @Size(max = 20)
    private String listingType;

    @Size(max = 20)
    private String shopStatus;

    @NotBlank
    @Size(max = 100)
    private String medium;

    @Size(max = 2000)
    private String description;

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    /** Optional catalog date as yyyy-MM-dd (maps to date_created). */
    @Size(max = 10)
    @Pattern(regexp = "^$|^\\d{4}-\\d{2}-\\d{2}$", message = "Date must be yyyy-MM-dd")
    private String dateCreated;

    /**
     * When true on update, gallery is rebuilt from keepImageUrls + new images.
     * Omit / false leaves existing images unchanged (unless new uploads are sent).
     */
    private Boolean replaceImages;

    /** Existing image URLs to retain when replaceImages is true (visit order). */
    private java.util.List<String> keepImageUrls;

    /**
     * Gallery rebuild sequence: each entry is "existing" or "new".
     * "existing" consumes keepImageUrls in order; "new" consumes images[] in order.
     */
    private java.util.List<String> imageSequence;

    private MultipartFile[] images;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getShape() { return shape; }
    public void setShape(String shape) { this.shape = shape; }
    public String getWidth() { return width; }
    public void setWidth(String width) { this.width = width; }
    public String getHeight() { return height; }
    public void setHeight(String height) { this.height = height; }
    public String getDiameter() { return diameter; }
    public void setDiameter(String diameter) { this.diameter = diameter; }
    public String getDimUnit() { return dimUnit; }
    public void setDimUnit(String dimUnit) { this.dimUnit = dimUnit; }
    public String getStyle() { return style; }
    public void setStyle(String style) { this.style = style; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getListingType() { return listingType; }
    public void setListingType(String listingType) { this.listingType = listingType; }
    public String getShopStatus() { return shopStatus; }
    public void setShopStatus(String shopStatus) { this.shopStatus = shopStatus; }
    public String getMedium() { return medium; }
    public void setMedium(String medium) { this.medium = medium; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getDateCreated() { return dateCreated; }
    public void setDateCreated(String dateCreated) { this.dateCreated = dateCreated; }
    public Boolean getReplaceImages() { return replaceImages; }
    public void setReplaceImages(Boolean replaceImages) { this.replaceImages = replaceImages; }
    public java.util.List<String> getKeepImageUrls() { return keepImageUrls; }
    public void setKeepImageUrls(java.util.List<String> keepImageUrls) {
        this.keepImageUrls = keepImageUrls;
    }
    public java.util.List<String> getImageSequence() { return imageSequence; }
    public void setImageSequence(java.util.List<String> imageSequence) {
        this.imageSequence = imageSequence;
    }
    public MultipartFile[] getImages() { return images; }
    public void setImages(MultipartFile[] images) { this.images = images; }
}
