package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;

// JPA repository for Commission entities
public interface CommissionRepository extends JpaRepository<Commission, Long> {
}
