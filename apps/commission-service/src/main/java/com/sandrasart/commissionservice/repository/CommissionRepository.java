package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// JPA access for commission_requests rows.
public interface CommissionRepository extends JpaRepository<Commission, Long> {

    // Admin list filter by workflow status (New, Awaiting Payment, In Progress, Closed).
    Page<Commission> findByStatus(String status, Pageable pageable);

    // ADMIN inbox scoped to assignee email (SUPER_ADMIN still uses findAll / findByStatus).
    Page<Commission> findByAssignedAdminEmailIgnoreCase(String assignedAdminEmail, Pageable pageable);

    // ADMIN inbox with status filter, scoped to assignee email.
    Page<Commission> findByAssignedAdminEmailIgnoreCaseAndStatus(
            String assignedAdminEmail, String status, Pageable pageable);

    // Customer /my history lookup by normalized email, newest first.
    List<Commission> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    // Customer and admin lookup by Sandra request number (SR…).
    Optional<Commission> findByPublicCodeIgnoreCase(String publicCode);

    // Used when minting a new public code so collisions are rejected.
    boolean existsByPublicCodeIgnoreCase(String publicCode);

    // Guest email-link lookup. High-entropy token, not publicCode.
    Optional<Commission> findByAccessToken(String accessToken);
}
