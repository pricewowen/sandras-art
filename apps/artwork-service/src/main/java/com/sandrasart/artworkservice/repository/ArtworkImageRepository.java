package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.ArtworkImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

// JPA repository for ArtworkImage entities
public interface ArtworkImageRepository extends JpaRepository<ArtworkImage, Long> {
    // Returns all images belonging to the given artwork ID
    List<ArtworkImage> findByArtworkId(Long artworkId);
}
