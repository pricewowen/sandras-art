package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.CommissionImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// JPA access for commission_images reference photo rows.
public interface CommissionImageRepository extends JpaRepository<CommissionImage, Long> {

    // Gallery order for one commission. Loaded on every withImages attach.
    List<CommissionImage> findByCommissionIdOrderBySortOrderAscIdAsc(Long commissionId);

    // Enforces MAX_FILES cap before new uploads on the blob hop.
    long countByCommissionId(Long commissionId);
}
