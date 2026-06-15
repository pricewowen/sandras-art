package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

// JPA repository for Artwork entities with derived query methods
public interface ArtworkRepository extends JpaRepository<Artwork, Long> {
    // Returns a paginated list of artworks matching the given category
    Page<Artwork> findByCategory(String category, Pageable pageable);
    // Returns all artworks matching the given medium
    List<Artwork> findByMedium(String medium);
}
