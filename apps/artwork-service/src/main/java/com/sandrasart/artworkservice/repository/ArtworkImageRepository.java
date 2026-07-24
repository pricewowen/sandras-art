package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.ArtworkImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

// JPA repository for artwork_images rows linked to a parent artwork.
// Service hydrates galleries on reads and rebuilds rows on gallery replace.
public interface ArtworkImageRepository extends JpaRepository<ArtworkImage, Long> {

    // Gallery load hop. Sort order first, then id, so cover image stays first.
    List<ArtworkImage> findByArtworkIdOrderBySortOrderAscIdAsc(Long artworkId);

    // Wipe all image rows for one artwork before a replaceImages rebuild.
    // Caller deletes Azure blobs separately after the DB commit succeeds.
    @Modifying
    @Transactional
    void deleteByArtworkId(Long artworkId);
}
