package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.CommissionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommissionRequestRepository extends JpaRepository<CommissionRequest, Long> {
}
