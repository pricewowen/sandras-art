package com.sandrasart.artworkservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

// Multipart create and update body. Field sizes match artworks table columns.
// Controllers bind form parts here, then ArtworkService maps them onto the entity.
public class ArtworkCreateRequest {

    // Public title shown in browse grids and detail pages.
    @NotBlank
    @Size(max = 150)
    private String title;

    // Browse filter tag from the form. Service maps this onto entity.category.
    @Size(max = 100)
    private String type;

    // Shape drives which dimension fields apply. Must be rectangle or circle.
    @NotBlank
    @Size(max = 20)
    @Pattern(regexp = "^(?i)(rectangle|circle)$", message = "Shape must be rectangle or circle")
    private String shape;

    // Width for rectangle pieces. Stored as text to preserve fractional input.
    @Size(max = 10)
    private String width;

    // Height for rectangle pieces. Stored as text to preserve fractional input.
    @Size(max = 10)
    private String height;

    // Diameter for circle pieces. Stored as text to preserve fractional input.
    @Size(max = 10)
    private String diameter;

    // Unit for structured dimensions. Must be in, cm, or ft.
    @NotBlank
    @Size(max = 10)
    @Pattern(regexp = "^(?i)(in|cm|ft)$", message = "Unit must be in, cm, or ft")
    private String dimUnit;

    // Optional style tag for filtering and display.
    @Size(max = 100)
    private String style;

    // Availability label such as Available or Sold.
    @Size(max = 20)
    private String status;

    // portfolio or shop. Controls blob folder (pieces vs listings) and shop-only fields.
    @Size(max = 20)
    private String listingType;

    // Shop lifecycle flag such as available or sold. Meaningful mainly when listingType is shop.
    @Size(max = 20)
    private String shopStatus;

    // Material or technique label shown on cards and detail pages.
    @NotBlank
    @Size(max = 100)
    private String medium;

    // Longer description for detail views and admin editing.
    @Size(max = 2000)
    private String description;

    // Shop price in dollars. Required even for portfolio-only works.
    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    // Optional catalog date as yyyy-MM-dd. Service maps this onto date_created.
    @Size(max = 10)
    @Pattern(regexp = "^$|^\\d{4}-\\d{2}-\\d{2}$", message = "Date must be yyyy-MM-dd")
    private String dateCreated;

    // When true on update, gallery is rebuilt from keepImageUrls plus new images.
    // Omit or false leaves existing images unchanged unless new uploads are sent.
    private Boolean replaceImages;

    // Existing image URLs to retain when replaceImages is true, in visit order.
    private java.util.List<String> keepImageUrls;

    // Gallery rebuild sequence. Each entry is existing or new.
    // existing consumes keepImageUrls in order, then new consumes images in order.
    private java.util.List<String> imageSequence;

    // New multipart uploads. Watermark hop, then Azure blob hop, then artwork_images row.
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
