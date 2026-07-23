package com.sandrasart.orderservice.controller;

import com.sandrasart.orderservice.dto.ApiResponse;
import com.sandrasart.orderservice.dto.OrderCreateRequest;
import com.sandrasart.orderservice.dto.OrderStatusRequest;
import com.sandrasart.orderservice.entity.ShopOrder;
import com.sandrasart.orderservice.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// REST controller for shop orders (customer checkout + admin inbox)
@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;
    private final String internalSharedSecret;

    public OrderController(
            OrderService orderService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.orderService = orderService;
        this.internalSharedSecret = internalSharedSecret;
    }

    // Authenticated checkout placeholder — email always taken from the JWT subject
    @PostMapping
    public ResponseEntity<ApiResponse<ShopOrder>> create(
            @Valid @RequestBody OrderCreateRequest req,
            Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        req.setEmail(authentication.getName());
        ShopOrder saved = orderService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Order received. Thank you for your purchase."));
    }

    /**
     * Service-to-service create (Stripe webhook via artwork-service).
     * Requires X-Internal-Secret matching app.internal.shared-secret.
     */
    @PostMapping("/internal")
    public ResponseEntity<ApiResponse<ShopOrder>> createInternal(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @Valid @RequestBody OrderCreateRequest req) {
        if (internalSharedSecret == null || internalSharedSecret.isBlank()
                || secret == null || !internalSharedSecret.equals(secret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Email is required"));
        }
        ShopOrder saved = orderService.createFromInternal(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Order received."));
    }

    // Customer — orders matching the signed-in email
    @GetMapping("/my")
    public ApiResponse<List<ShopOrder>> getMine(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(orderService.getMine(email));
    }

    // Protected — admin list (JWT required)
    @GetMapping
    public ApiResponse<List<ShopOrder>> getAll() {
        return ApiResponse.ok(orderService.getAll());
    }

    // Protected — admin detail (JWT required)
    @GetMapping("/{id}")
    public ApiResponse<ShopOrder> getById(@PathVariable Long id) {
        return ApiResponse.ok(orderService.getById(id));
    }

    // Protected — update fulfillment status (JWT required)
    @PatchMapping("/{id}/status")
    public ApiResponse<ShopOrder> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest req) {
        return ApiResponse.ok(orderService.updateStatus(id, req), "Status updated.");
    }
}
