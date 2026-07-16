package com.sandrasart.commissionservice.repository;

import com.sandrasart.commissionservice.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
 repository for Commission entities
public interface CommissionRepository extends JpaRepository<Commission, Long> {

    /*
     * Admin inbox filter:
     *
     * Example:
     * Show all New commissions
     */
    List<Commission> findByStatus(String status);



    /*
     * Admin inbox sorting:
     *
     * Returns newest commission requests first.
     */
    List<Commission> findAllByOrderByDateCreatedDesc();



    /*
     * Combined admin filter:
     *
     * Example:
     * Find New commissions ordered by newest.
     */
    List<Commission> findByStatusOrderByDateCreatedDesc(String status);

}


}
