package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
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

    @Column(length = 100)
    private String dimensions;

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

    @Column(updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    private LocalDateTime dateUpdated = LocalDateTime.now();

    @Transient
    private List<ArtworkImage> images;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getDimensions() { return dimensions; }
    public BigDecimal getPrice() { return price; }
    public String getCategory() { return category; }
    public String getMedium() { return medium; }
    public String getListingType() { return listingType; }
    public String getShopStatus() { return shopStatus; }
    public String getStyle() { return style; }
    public String getStatus() { return status; }
    public LocalDateTime getDateCreated() { return dateCreated; }
    public LocalDateTime getDateUpdated() { return dateUpdated; }
    public List<ArtworkImage> getImages() { return images; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public void setCategory(String category) { this.category = category; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setListingType(String listingType) { this.listingType = listingType; }
    public void setShopStatus(String shopStatus) { this.shopStatus = shopStatus; }
    public void setStyle(String style) { this.style = style; }
    public void setStatus(String status) { this.status = status; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
    public void setDateUpdated(LocalDateTime dateUpdated) { this.dateUpdated = dateUpdated; }
    public void setImages(List<ArtworkImage> images) { this.images = images; }
}