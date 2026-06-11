package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;

// JPA repository for Commission entities providing standard CRUD operations
public interface CommissionRepository extends JpaRepository<Commission, Long> {
}
