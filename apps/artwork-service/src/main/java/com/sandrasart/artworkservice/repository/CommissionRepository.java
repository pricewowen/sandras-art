package com.sandrasart.artworkservice.repository;

import com.sandrasart.artworkservice.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommissionRepository extends JpaRepository<Commission, Long> {
}
