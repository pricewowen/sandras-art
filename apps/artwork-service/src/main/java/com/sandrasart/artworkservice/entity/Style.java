package com.sandrasart.artworkservice.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

// Controlled style vocabulary. Linked to artworks via artwork_styles.
// Rows with zero joins are pruned after admin save or soft-delete.
@Entity
@Table(name = "styles")
public class Style {

    // Surrogate key. Join table artwork_styles stores this id.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Display name shown in admin TaxonomyPicker and shop detail Style meta.
    // AI describe may suggest this label before the admin saves.
    @Column(nullable = false, length = 100)
    private String name;

    // When the vocabulary row was first created. Not shown on the public site.
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
