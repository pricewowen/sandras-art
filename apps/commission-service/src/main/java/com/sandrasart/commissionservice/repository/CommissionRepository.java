package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// JPA access for commission_requests rows
public interface CommissionRepository extends JpaRepository<Commission, Long> {

    // Admin list filter by workflow status
    Page<Commission> findByStatus(String status, Pageable pageable);

    // Admin list with no status filter
    Page<Commission> findAll(Pageable pageable);

    // Customer /my history lookup by normalized email
    List<Commission> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    // Customer and admin lookup by Sandra request number (SR…)
    Optional<Commission> findByPublicCodeIgnoreCase(String publicCode);

    boolean existsByPublicCodeIgnoreCase(String publicCode);

    // Guest email-link lookup. High-entropy token, not publicCode.
    Optional<Commission> findByAccessToken(String accessToken);
}
