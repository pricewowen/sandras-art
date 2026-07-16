package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.ArtworkImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

// JPA repository for ArtworkImage entities
public interface ArtworkImageRepository extends JpaRepository<ArtworkImage, Long> {
    // Returns gallery images for an artwork in display order.
    List<ArtworkImage> findByArtworkIdOrderBySortOrderAscIdAsc(Long artworkId);

    @Modifying
    @Transactional
    void deleteByArtworkId(Long artworkId);
}
