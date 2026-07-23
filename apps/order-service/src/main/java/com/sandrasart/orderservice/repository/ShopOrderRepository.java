package com.sandrasart.orderservice.repository;

import com.sandrasart.orderservice.entity.ShopOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// JPA repository for shop orders
public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {
    List<ShopOrder> findAllByOrderByDateCreatedDesc();

    List<ShopOrder> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    Optional<ShopOrder> findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(
            Long artworkId, String status);
}
