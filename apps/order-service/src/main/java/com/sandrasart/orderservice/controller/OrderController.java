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

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

// REST controller for shop orders (customer checkout + admin inbox)
@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;
    // Shared secret for artwork-service webhook calls, not a JWT
    private final String internalSharedSecret;

    public OrderController(
            OrderService orderService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.orderService = orderService;
        this.internalSharedSecret = internalSharedSecret;
    }

    // POST /orders, public checkout path, JWT required by SecurityConfig
    // Email in the body is ignored, JWT subject is the buyer identity
    @PostMapping
    public ResponseEntity<ApiResponse<ShopOrder>> create(
            @Valid @RequestBody OrderCreateRequest req,
            Authentication authentication) {
        // JwtAuthFilter should always set this for POST /orders
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        // Overwrite request email so clients cannot order on someone else's account
        req.setEmail(authentication.getName());
        ShopOrder saved = orderService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Order received. Thank you for your purchase."));
    }

    // POST /orders/internal, service-to-service path from artwork-service Stripe webhook
    // SecurityConfig permits this without JWT, trust comes from X-Internal-Secret header
    @PostMapping("/internal")
    public ResponseEntity<ApiResponse<ShopOrder>> createInternal(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @Valid @RequestBody OrderCreateRequest req) {
        // Reject when secret is missing, blank, or does not match app.internal.shared-secret
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        // Webhook payload must include buyer email because there is no JWT subject
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Email is required"));
        }
        // Same persistence logic as public create, including idempotent artwork guard
        ShopOrder saved = orderService.createFromInternal(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Order received."));
    }

    // GET /orders/my, customer order list scoped to JWT email
    @GetMapping("/my")
    public ApiResponse<List<ShopOrder>> getMine(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(orderService.getMine(email));
    }

    // GET /orders/my/{id}, customer detail when JWT email owns the order
    // Path accepts SO… public code (preferred) or legacy numeric id.
    @GetMapping("/my/{id}")
    public ApiResponse<ShopOrder> getMineById(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(orderService.getMineByKey(email, id));
    }

    // GET /orders, admin inbox, JWT role ADMIN or SUPER_ADMIN required
    @GetMapping
    public ApiResponse<List<ShopOrder>> getAll() {
        return ApiResponse.ok(orderService.getAll());
    }

    // GET /orders/{id}, admin detail view, JWT admin role required
    @GetMapping("/{id}")
    public ApiResponse<ShopOrder> getById(@PathVariable String id) {
        return ApiResponse.ok(orderService.resolve(id));
    }

    // PATCH /orders/{id}/status, admin fulfillment update, JWT admin role required
    // Body uses OrderStatusRequest, validated again in OrderService
    @PatchMapping("/{id}/status")
    public ApiResponse<ShopOrder> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody OrderStatusRequest req) {
        return ApiResponse.ok(orderService.updateStatus(id, req), "Status updated.");
    }

    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
