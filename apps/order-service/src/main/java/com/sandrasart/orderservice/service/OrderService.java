package com.sandrasart.orderservice.service;

import com.sandrasart.orderservice.dto.OrderCreateRequest;
import com.sandrasart.orderservice.dto.OrderStatusRequest;
import com.sandrasart.orderservice.entity.ShopOrder;
import com.sandrasart.orderservice.notification.NotificationPort;
import com.sandrasart.orderservice.repository.ShopOrderRepository;
import com.sandrasart.common.PublicRefCodes;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

// Business logic for shop order create, list, and status updates
@Service
public class OrderService {

    // Guest status link lifetime from create.
    private static final int ACCESS_TOKEN_DAYS = 90;

    // Allowed fulfillment lifecycle values for admin PATCH /orders/{id}/status
    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "Pending", "Preparing", "Ready", "Completed", "Cancelled"
    );

    private final ShopOrderRepository shopOrderRepository;
    private final NotificationPort notificationPort;

    public OrderService(ShopOrderRepository shopOrderRepository, NotificationPort notificationPort) {
        this.shopOrderRepository = shopOrderRepository;
        this.notificationPort = notificationPort;
    }

    // Shared create path for JWT checkout and internal webhook create
    public ShopOrder create(OrderCreateRequest req) {
        // Prevent duplicate open orders when Stripe webhook retries for same artwork
        Optional<ShopOrder> existing = findOpenOrderForArtwork(req.getArtworkId());
        if (existing.isPresent()) {
            return existing.get();
        }

        ShopOrder order = new ShopOrder();
        order.setPublicCode(PublicRefCodes.nextOrderCode(
                shopOrderRepository::existsByPublicCodeIgnoreCase));
        order.setFirstName(req.getFirstName());
        order.setLastName(req.getLastName());
        order.setEmail(req.getEmail());
        order.setPhone(req.getPhone());
        applyFulfillment(order, req);
        order.setArtworkId(req.getArtworkId());
        order.setArtworkTitle(req.getArtworkTitle());
        order.setTotalAmount(req.getTotalAmount());
        // Every new order starts in Pending until admin moves it forward
        order.setStatus("Pending");
        // Orders are created after payment (Stripe webhook or checkout stub).
        order.setPaidAt(LocalDateTime.now());
        mintAccessToken(order);
        ShopOrder saved = shopOrderRepository.save(order);
        notificationPort.notifyCustomerOrderCreated(saved);
        return saved;
    }

    // Entry point for POST /orders/internal from artwork-service after payment
    public ShopOrder createFromInternal(OrderCreateRequest req) {
        return create(req);
    }

    // Guest status page via email access token. Uniform 404 for missing/expired.
    public ShopOrder getByAccessToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        ShopOrder order = shopOrderRepository.findByAccessToken(accessToken.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        LocalDateTime expires = order.getAccessTokenExpiresAt();
        if (expires == null || expires.isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        return order;
    }

    private static void mintAccessToken(ShopOrder order) {
        order.setAccessToken(UUID.randomUUID().toString().replace("-", ""));
        order.setAccessTokenExpiresAt(LocalDateTime.now().plusDays(ACCESS_TOKEN_DAYS));
    }

    // Finds newest non-Cancelled order for an artwork, used for webhook idempotency
    public Optional<ShopOrder> findOpenOrderForArtwork(Long artworkId) {
        if (artworkId == null) {
            return Optional.empty();
        }
        return shopOrderRepository
                .findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(artworkId, "Cancelled");
    }

    // Admin inbox sorted newest first
    public List<ShopOrder> getAll() {
        return shopOrderRepository.findAllByOrderByDateCreatedDesc();
    }

    // Customer history for the email taken from JWT subject
    public List<ShopOrder> getMine(String email) {
        if (email == null || email.isBlank()) {
            return List.of();
        }
        return shopOrderRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(email.trim());
    }

    // Customer detail. 404 when missing or owned by a different email.
    public ShopOrder getMineByKey(String email, String key) {
        ShopOrder order = resolve(key);
        if (email == null || email.isBlank()
                || order.getEmail() == null
                || !order.getEmail().equalsIgnoreCase(email.trim())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        return order;
    }

    public ShopOrder getById(Long id) {
        return shopOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    // Resolve SO… public code or legacy numeric id for URL path segments.
    public ShopOrder resolve(String key) {
        if (key == null || key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        String trimmed = key.trim();
        if (PublicRefCodes.looksLikeOrderCode(trimmed)) {
            return shopOrderRepository.findByPublicCodeIgnoreCase(PublicRefCodes.normalize(trimmed))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        }
        try {
            return getById(Long.parseLong(trimmed));
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
    }

    // Admin status transition, rejects values outside ALLOWED_STATUSES
    public ShopOrder updateStatus(String key, OrderStatusRequest req) {
        ShopOrder order = resolve(key);
        String status = req.getStatus() == null ? "" : req.getStatus().trim();
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid status. Use Pending, Preparing, Ready, Completed, or Cancelled");
        }
        order.setStatus(status);
        order.setDateUpdated(LocalDateTime.now());
        return shopOrderRepository.save(order);
    }

    // Maps pickup vs dropoff fields from create request onto the entity
    private static void applyFulfillment(ShopOrder order, OrderCreateRequest req) {
        String method = blankToNull(req.getFulfillmentMethod());
        if (method != null) {
            method = method.toLowerCase(Locale.ROOT);
        }
        order.setFulfillmentMethod(method);
        // Dropoff requires a street address, pickup clears address lines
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
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
