package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Style;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// JPA access to the styles vocabulary table in artwork_db.
// Admin Style TaxonomyPicker and AI describe suggestions resolve through these rows.
public interface StyleRepository extends JpaRepository<Style, Long> {

    // Case-insensitive lookup so Modern and modern share one vocabulary row.
    @Query("SELECT s FROM Style s WHERE lower(s.name) = lower(:name)")
    Optional<Style> findByNameIgnoreCase(@Param("name") String name);

    // Names still joined to at least one non-deleted artwork.
    // Feeds browse facets and admin taxonomy seed lists.
    @Query(value = """
            SELECT s.name FROM styles s
            WHERE EXISTS (
              SELECT 1 FROM artwork_styles ast
              INNER JOIN artworks a ON a.id = ast.artwork_id
              WHERE ast.style_id = s.id AND a.deleted_at IS NULL
            )
            ORDER BY lower(s.name)
            """, nativeQuery = true)
    List<String> findUsedNames();

    // Drop vocabulary rows with no active artwork joins after admin save or soft-delete.
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
            DELETE FROM styles s
            WHERE NOT EXISTS (
              SELECT 1 FROM artwork_styles ast
              INNER JOIN artworks a ON a.id = ast.artwork_id
              WHERE ast.style_id = s.id AND a.deleted_at IS NULL
            )
            """, nativeQuery = true)
    int deleteOrphans();
}
