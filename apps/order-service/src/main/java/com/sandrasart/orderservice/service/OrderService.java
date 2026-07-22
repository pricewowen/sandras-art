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
        ShopOrder order = new ShopOrder();
        order.setFirstName(req.getFirstName());
        order.setLastName(req.getLastName());
        order.setEmail(req.getEmail());
        order.setPhone(req.getPhone());
        order.setCity(req.getCity());
        order.setPostalCode(normalizePostalCode(req.getPostalCode()));
        order.setShippingAddress(req.getShippingAddress());
        order.setArtworkId(req.getArtworkId());
        order.setArtworkTitle(req.getArtworkTitle());
        order.setTotalAmount(req.getTotalAmount());
        order.setStatus("Pending");
        return shopOrderRepository.save(order);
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

    /** Normalize Canadian postal to `A1A 1A1`, or null if blank/invalid. */
    static String normalizePostalCode(String value) {
        if (value == null || value.isBlank()) return null;
        String compact = value.replaceAll("\\s+", "").toUpperCase();
        if (!compact.matches("^[A-Z]\\d[A-Z]\\d[A-Z]\\d$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter a Canadian postal code (e.g. T2P 1J9)");
        }
        return compact.substring(0, 3) + " " + compact.substring(3);
    }
}
