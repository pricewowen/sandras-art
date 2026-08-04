package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// JPA access to the materials vocabulary table in artwork_db.
// Admin TaxonomyPicker and ArtworkService create or reuse rows by case-insensitive name.
public interface MaterialRepository extends JpaRepository<Material, Long> {

    // Case-insensitive lookup so Epoxy and epoxy share one vocabulary row.
    @Query("SELECT m FROM Material m WHERE lower(m.name) = lower(:name)")
    Optional<Material> findByNameIgnoreCase(@Param("name") String name);

    // Names still joined to at least one non-deleted artwork.
    // Feeds browse facets and admin taxonomy seed lists.
    @Query(value = """
            SELECT m.name FROM materials m
            WHERE EXISTS (
              SELECT 1 FROM artwork_materials am
              INNER JOIN artworks a ON a.id = am.artwork_id
              WHERE am.material_id = m.id AND a.deleted_at IS NULL
            )
            ORDER BY lower(m.name)
            """, nativeQuery = true)
    List<String> findUsedNames();

    // Drop vocabulary rows with no active artwork joins after admin save or soft-delete.
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
            DELETE FROM materials m
            WHERE NOT EXISTS (
              SELECT 1 FROM artwork_materials am
              INNER JOIN artworks a ON a.id = am.artwork_id
              WHERE am.material_id = m.id AND a.deleted_at IS NULL
            )
            """, nativeQuery = true)
    int deleteOrphans();
}
