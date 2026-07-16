package com.sandrasart.artworkservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "artwork_images")
public class ArtworkImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "artwork_id", nullable = false)
    private Long artworkId;

    @Column(name = "image_url", nullable = false, length = 1024)
    private String imageUrl;

    /** Lower values appear first in the gallery (0 = primary). */
    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    public Long getId() { return id; }
    public Long getArtworkId() { return artworkId; }
    public String getImageUrl() { return imageUrl; }
    public Integer getSortOrder() { return sortOrder; }
    public LocalDateTime getDateCreated() { return dateCreated; }

    public void setId(Long id) { this.id = id; }
    public void setArtworkId(Long artworkId) { this.artworkId = artworkId; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
}
