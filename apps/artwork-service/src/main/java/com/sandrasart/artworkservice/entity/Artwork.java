package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "artworks")
public class Artwork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    /** Display string (e.g. "24 x 36 in" or "Ø 48 in"); kept for browse/search. */
    @Column(length = 100)
    private String dimensions;

    /** rectangle | circle */
    @Column(nullable = false, length = 20)
    private String shape;

    @Column(length = 40)
    private String width;

    @Column(length = 40)
    private String height;

    @Column(length = 40)
    private String diameter;

    /** in | cm | ft */
    @Column(name = "dim_unit", nullable = false, length = 10)
    private String dimUnit;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(length = 100)
    private String category;

    @Column(nullable = false, length = 100)
    private String medium;

    @Column(name = "listing_type", nullable = false, length = 20)
    private String listingType = "portfolio";

    @Column(name = "shop_status", length = 20)
    private String shopStatus;

    @Column(length = 100)
    private String style;

    @Column(nullable = false, length = 20)
    private String status = "Available";

    @Column(name = "date_created")
    private LocalDateTime dateCreated = LocalDateTime.now();

    private LocalDateTime dateUpdated = LocalDateTime.now();

    /**
     * Soft-delete timestamp. Null = active in catalog.
     * Rows are retained so shop_orders.artwork_id soft-refs never point at a missing artwork.
     */
    @JsonIgnore
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Transient
    private List<ArtworkImage> images;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getDimensions() { return dimensions; }
    public String getShape() { return shape; }
    public String getWidth() { return width; }
    public String getHeight() { return height; }
    public String getDiameter() { return diameter; }
    public String getDimUnit() { return dimUnit; }
    public BigDecimal getPrice() { return price; }
    public String getCategory() { return category; }
    public String getMedium() { return medium; }
    public String getListingType() { return listingType; }
    public String getShopStatus() { return shopStatus; }
    public String getStyle() { return style; }
    public String getStatus() { return status; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }
    @JsonIgnore
    public LocalDateTime getDeletedAt() { return deletedAt; }
    public List<ArtworkImage> getImages() { return images; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setShape(String shape) { this.shape = shape; }
    public void setWidth(String width) { this.width = width; }
    public void setHeight(String height) { this.height = height; }
    public void setDiameter(String diameter) { this.diameter = diameter; }
    public void setDimUnit(String dimUnit) { this.dimUnit = dimUnit; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public void setCategory(String category) { this.category = category; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setListingType(String listingType) { this.listingType = listingType; }
    public void setShopStatus(String shopStatus) { this.shopStatus = shopStatus; }
    public void setStyle(String style) { this.style = style; }
    public void setStatus(String status) { this.status = status; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
    public void setDeletedAt(LocalDateTime deletedAt) { this.deletedAt = deletedAt; }
    public void setImages(List<ArtworkImage> images) { this.images = images; }
}
