package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity representing an image associated with an artwork
@Entity
@Table(name = "artwork_images")
public class ArtworkImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign key reference to the parent artwork
    @Column(name = "artwork_id", nullable = false)
    private Long artworkId;

    // Azure Blob Storage URL for the image
    @Column(name = "image_url", nullable = false, length = 1024)
    private String imageUrl;

    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    public Long getId() { return id; }
    public Long getArtworkId() { return artworkId; }
    public String getImageUrl() { return imageUrl; }
    public LocalDateTime getDateCreated() { return dateCreated; }

    public void setId(Long id) { this.id = id; }
    public void setArtworkId(Long artworkId) { this.artworkId = artworkId; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
}
