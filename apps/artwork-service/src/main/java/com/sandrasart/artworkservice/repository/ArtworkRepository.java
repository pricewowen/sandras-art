package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Artwork;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

// Spring Data JPA repository for artwork catalog queries.
// Soft-delete is enforced via deletedAtIsNull on finders and Specifications.
// JpaSpecificationExecutor backs the ArtworkBrowseCriteria plus ArtworkSpecifications browse path.
public interface ArtworkRepository extends JpaRepository<Artwork, Long>, JpaSpecificationExecutor<Artwork> {

    // Load one active artwork by id for detail and admin edit flows.
    Optional<Artwork> findByIdAndDeletedAtIsNull(Long id);

    // Distinct non-blank categories on active artworks for admin taxonomy pickers.
    @Query("""
            select distinct a.category from Artwork a
            where a.deletedAt is null
              and a.category is not null
              and trim(a.category) <> ''
            order by a.category
            """)
    List<String> findUsedCategories();
}
