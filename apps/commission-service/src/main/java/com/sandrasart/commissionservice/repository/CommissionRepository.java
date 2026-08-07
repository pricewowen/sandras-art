package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// JPA access for commission_requests rows.
public interface CommissionRepository extends JpaRepository<Commission, Long> {

    // Admin list filter by workflow status (New, Awaiting Payment, In Progress, Closed).
    Page<Commission> findByStatus(String status, Pageable pageable);

    // ADMIN inbox: unassigned + own claims (SUPER_ADMIN still uses findAll / findByStatus).
    @Query("""
            SELECT c FROM Commission c
            WHERE c.assignedAdminEmail IS NULL
               OR TRIM(c.assignedAdminEmail) = ''
               OR LOWER(c.assignedAdminEmail) = LOWER(:email)
            """)
    Page<Commission> findAdminInbox(@Param("email") String email, Pageable pageable);

    // ADMIN inbox with status filter: unassigned + own claims.
    @Query("""
            SELECT c FROM Commission c
            WHERE (c.assignedAdminEmail IS NULL
               OR TRIM(c.assignedAdminEmail) = ''
               OR LOWER(c.assignedAdminEmail) = LOWER(:email))
              AND c.status = :status
            """)
    Page<Commission> findAdminInboxByStatus(
            @Param("email") String email, @Param("status") String status, Pageable pageable);

    // Customer /my history lookup by normalized email, newest first.
    List<Commission> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    // Customer and admin lookup by Sandra request number (SR…).
    Optional<Commission> findByPublicCodeIgnoreCase(String publicCode);

    // Used when minting a new public code so collisions are rejected.
    boolean existsByPublicCodeIgnoreCase(String publicCode);

    // Guest email-link lookup. High-entropy token, not publicCode.
    Optional<Commission> findByAccessToken(String accessToken);
}
