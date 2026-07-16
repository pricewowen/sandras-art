package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.CommissionImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommissionImageRepository extends JpaRepository<CommissionImage, Long> {
    List<CommissionImage> findByCommissionIdOrderBySortOrderAscIdAsc(Long commissionId);
    long countByCommissionId(Long commissionId);
}
