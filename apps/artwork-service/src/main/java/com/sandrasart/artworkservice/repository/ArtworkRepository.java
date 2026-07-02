package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ArtworkRepository extends JpaRepository<Artwork, Long> {
    Page<Artwork> findByCategory(String category, Pageable pageable);

    Page<Artwork> findByListingType(String listingType, Pageable pageable);

    Page<Artwork> findByListingTypeAndCategory(String listingType, String category, Pageable pageable);

    Page<Artwork> findByListingTypeAndShopStatus(String listingType, String shopStatus, Pageable pageable);

    Page<Artwork> findByListingTypeAndCategoryAndShopStatus(
            String listingType, String category, String shopStatus, Pageable pageable);

    List<Artwork> findByMedium(String medium);
}
