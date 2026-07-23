package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Artwork;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

// Spring Data JPA repository for artwork catalog queries.
// Every finder excludes soft-deleted rows via deletedAtIsNull.
public interface ArtworkRepository extends JpaRepository<Artwork, Long> {

    // Load one active artwork by id for detail and admin edit flows.
    Optional<Artwork> findByIdAndDeletedAtIsNull(Long id);

    // Paginated list of all active artworks for admin catalog views.
    Page<Artwork> findByDeletedAtIsNull(Pageable pageable);

    // Paginated browse filtered by category tag.
    Page<Artwork> findByCategoryAndDeletedAtIsNull(String category, Pageable pageable);

    // Paginated browse filtered by listing type (portfolio or shop).
    Page<Artwork> findByListingTypeAndDeletedAtIsNull(String listingType, Pageable pageable);

    // Paginated browse filtered by listing type and category together.
    Page<Artwork> findByListingTypeAndCategoryAndDeletedAtIsNull(
            String listingType, String category, Pageable pageable);

    // Paginated shop browse filtered by listing type and shop status.
    Page<Artwork> findByListingTypeAndShopStatusAndDeletedAtIsNull(
            String listingType, String shopStatus, Pageable pageable);

    // Paginated shop browse filtered by listing type, category, and shop status.
    Page<Artwork> findByListingTypeAndCategoryAndShopStatusAndDeletedAtIsNull(
            String listingType, String category, String shopStatus, Pageable pageable);

    // Paginated admin shop list filtered by shop status alone.
    Page<Artwork> findByShopStatusAndDeletedAtIsNull(String shopStatus, Pageable pageable);

    // Paginated admin shop list filtered by category and shop status.
    Page<Artwork> findByCategoryAndShopStatusAndDeletedAtIsNull(
            String category, String shopStatus, Pageable pageable);

    // Non-paginated lookup by medium for related-work suggestions.
    List<Artwork> findByMediumAndDeletedAtIsNull(String medium);
}
