package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// JPA repository for Commission entities with pagination and status filter support
public interface CommissionRepository extends JpaRepository<Commission, Long> {

    // Returns a paginated list of commissions filtered by status
    Page<Commission> findByStatus(String status, Pageable pageable);

    // Returns all commissions with pagination (no status filter)
    Page<Commission> findAll(Pageable pageable);

    // Returns all commissions submitted by a specific email — for customer history
    List<Commission> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);
}
