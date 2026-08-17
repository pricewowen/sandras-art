package com.sandrasart.orderservice.repository;

import com.sandrasart.orderservice.entity.ShopOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// Spring Data JPA access to shop_orders in order_db.
public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {

    // Admin GET /orders inbox. Newest paid purchases first.
    List<ShopOrder> findAllByOrderByDateCreatedDesc();

    // ADMIN inbox includes unassigned rows plus rows claimed by this admin.
    @Query("""
            SELECT o
            FROM ShopOrder o
            WHERE o.assignedAdminEmail IS NULL
               OR TRIM(o.assignedAdminEmail) = ''
               OR LOWER(o.assignedAdminEmail) = LOWER(:email)
            ORDER BY o.dateCreated DESC
            """)
    List<ShopOrder> findAdminInbox(@Param("email") String email);

    // Account GET /orders/my. Case-insensitive match on JWT email subject.
    List<ShopOrder> findByEmailIgnoreCaseOrderByDateCreatedDesc(String email);

    // Webhook idempotency. Newest non-Cancelled order for an artwork_id soft-ref.
    Optional<ShopOrder> findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(
            Long artworkId, String status);

    // Customer and admin lookup by Sandra order number (SO…).
    Optional<ShopOrder> findByPublicCodeIgnoreCase(String publicCode);

    // Used when PublicRefCodes.nextOrderCode allocates a unique SO… on create.
    boolean existsByPublicCodeIgnoreCase(String publicCode);

    // Guest GET /orders/guest/{token}. High-entropy secret, not the publicCode.
    Optional<ShopOrder> findByAccessToken(String accessToken);
}
