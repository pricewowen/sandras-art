package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ArtworkRepository extends JpaRepository<Artwork, Long> {

    Optional<Artwork> findByIdAndDeletedAtIsNull(Long id);

    Page<Artwork> findByDeletedAtIsNull(Pageable pageable);

    Page<Artwork> findByCategoryAndDeletedAtIsNull(String category, Pageable pageable);

    Page<Artwork> findByListingTypeAndDeletedAtIsNull(String listingType, Pageable pageable);

    Page<Artwork> findByListingTypeAndCategoryAndDeletedAtIsNull(
            String listingType, String category, Pageable pageable);

    Page<Artwork> findByListingTypeAndShopStatusAndDeletedAtIsNull(
            String listingType, String shopStatus, Pageable pageable);

    Page<Artwork> findByListingTypeAndCategoryAndShopStatusAndDeletedAtIsNull(
            String listingType, String category, String shopStatus, Pageable pageable);

    Page<Artwork> findByShopStatusAndDeletedAtIsNull(String shopStatus, Pageable pageable);

    Page<Artwork> findByCategoryAndShopStatusAndDeletedAtIsNull(
            String category, String shopStatus, Pageable pageable);

    List<Artwork> findByMediumAndDeletedAtIsNull(String medium);
}
