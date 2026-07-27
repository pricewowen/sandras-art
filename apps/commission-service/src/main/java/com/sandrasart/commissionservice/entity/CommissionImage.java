package com.sandrasart.commissionservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA row for commission_images table. One row per reference photo blob.
@Entity
@Table(name = "commission_images")
public class CommissionImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Parent commission_requests id. Loaded by service, not a JPA relation.
    @Column(name = "commission_id", nullable = false)
    private Long commissionId;

    // Public Azure blob URL in the references container from the blob hop.
    @Column(name = "image_url", nullable = false, length = 1024)
    private String imageUrl;

    // Original client filename for admin review.
    @Column(name = "original_filename", length = 255)
    private String originalFilename;

    // Gallery order within one commission.
    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    // Upload timestamp for admin review. Not edited after insert.
    @Column(name = "date_created", updatable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    public Long getId() { return id; }
    public Long getCommissionId() { return commissionId; }
    public String getImageUrl() { return imageUrl; }
    public String getOriginalFilename() { return originalFilename; }
    public Integer getSortOrder() { return sortOrder; }
    public LocalDateTime getDateCreated() { return dateCreated; }

    public void setId(Long id) { this.id = id; }
    public void setCommissionId(Long commissionId) { this.commissionId = commissionId; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public void setDateCreated(LocalDateTime dateCreated) { this.dateCreated = dateCreated; }
}
