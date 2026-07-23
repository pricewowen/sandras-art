package com.sandrasart.orderservice.service;

import com.sandrasart.orderservice.dto.OrderCreateRequest;
import com.sandrasart.orderservice.dto.OrderStatusRequest;
import com.sandrasart.orderservice.entity.ShopOrder;
import com.sandrasart.orderservice.repository.ShopOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

// Business logic for shop order create, list, and status updates
@Service
public class OrderService {

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "Pending", "Processing", "Shipped", "Delivered", "Cancelled"
    );

    private final ShopOrderRepository shopOrderRepository;

    public OrderService(ShopOrderRepository shopOrderRepository) {
        this.shopOrderRepository = shopOrderRepository;
    }

    public ShopOrder create(OrderCreateRequest req) {
        Optional<ShopOrder> existing = findOpenOrderForArtwork(req.getArtworkId());
        if (existing.isPresent()) {
            return existing.get();
        }

        ShopOrder order = new ShopOrder();
        order.setFirstName(req.getFirstName());
        order.setLastName(req.getLastName());
        order.setEmail(req.getEmail());
        order.setPhone(req.getPhone());
        applyFulfillment(order, req);
        order.setArtworkId(req.getArtworkId());
        order.setArtworkTitle(req.getArtworkTitle());
        order.setTotalAmount(req.getTotalAmount());
        order.setStatus("Pending");
        return shopOrderRepository.save(order);
    }

    /** Idempotent create used by artwork-service Stripe webhook. */
    public ShopOrder createFromInternal(OrderCreateRequest req) {
        return create(req);
    }

    public Optional<ShopOrder> findOpenOrderForArtwork(Long artworkId) {
        if (artworkId == null) {
            return Optional.empty();
        }
        return shopOrderRepository
                .findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(artworkId, "Cancelled");
    }

    public List<ShopOrder> getAll() {
        return shopOrderRepository.findAllByOrderByDateCreatedDesc();
    }

    public List<ShopOrder> getMine(String email) {
        if (email == null || email.isBlank()) {
            return List.of();
        }
        return shopOrderRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(email.trim());
    }

    public ShopOrder getById(Long id) {
        return shopOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    public ShopOrder updateStatus(Long id, OrderStatusRequest req) {
        ShopOrder order = getById(id);
        String status = req.getStatus() == null ? "" : req.getStatus().trim();
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid status. Use Pending, Processing, Shipped, Delivered, or Cancelled");
        }
        order.setStatus(status);
        order.setDateUpdated(LocalDateTime.now());
        return shopOrderRepository.save(order);
    }

    private static void applyFulfillment(ShopOrder order, OrderCreateRequest req) {
        String method = blankToNull(req.getFulfillmentMethod());
        if (method != null) {
            method = method.toLowerCase(Locale.ROOT);
        }
        order.setFulfillmentMethod(method);
        if ("dropoff".equals(method)) {
            String line1 = blankToNull(req.getAddressLine1());
            if (line1 == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Address line 1 is required for drop-off");
            }
            order.setAddressLine1(line1);
            order.setAddressLine2(blankToNull(req.getAddressLine2()));
        } else {
            order.setAddressLine1(null);
            order.setAddressLine2(null);
        }
        order.setFulfillmentNotes(blankToNull(req.getFulfillmentNotes()));
        // Legacy shipping columns unused for new Calgary pickup / drop-off orders.
        order.setCity(null);
        order.setPostalCode(null);
        order.setShippingAddress(null);
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
