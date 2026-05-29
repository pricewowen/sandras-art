package com.sandrasart.artworkservice.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "artworks")
public class Artwork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String category;

    private String description;

    @Column(name = "image_url")
    private String imageUrl;

    private String dimensions;
    private String medium;
    private Short year;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public String getImageUrl() { return imageUrl; }
    public String getDimensions() { return dimensions; }
    public String getMedium() { return medium; }
    public Short getYear() { return year; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setCategory(String category) { this.category = category; }
    public void setDescription(String description) { this.description = description; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public void setMedium(String medium) { this.medium = medium; }
    public void setYear(Short year) { this.year = year; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}