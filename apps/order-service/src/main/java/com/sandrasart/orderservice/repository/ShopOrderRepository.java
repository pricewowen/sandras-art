package com.sandrasart.orderservice.repository;

import com.sandrasart.orderservice.entity.ShopOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// JPA repository for shop orders
public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {

    // Admin GET /orders inbox query
    List<ShopOrder> findAllByOrderByDateCreatedDesc();

    // Customer GET /orders/my query, case-insensitive email match
    List<ShopOrder> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    // Webhook idempotency, newest open order for artwork excluding Cancelled
    Optional<ShopOrder> findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(
            Long artworkId, String status);

    // Customer and admin lookup by Sandra order number (SO…)
    Optional<ShopOrder> findByPublicCodeIgnoreCase(String publicCode);

    // Used when allocating the next public code on create
    boolean existsByPublicCodeIgnoreCase(String publicCode);

    // Guest email-link lookup. High-entropy token, not publicCode.
    Optional<ShopOrder> findByAccessToken(String accessToken);
}
