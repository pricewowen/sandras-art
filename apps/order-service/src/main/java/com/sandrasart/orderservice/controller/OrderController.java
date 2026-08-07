package com.sandrasart.orderservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.orderservice.dto.EmailReassignRequest;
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
import java.util.Map;

// REST controller for shop orders. Customer list, admin inbox, and internal webhook create.
@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;
    // Shared secret for artwork-service webhook calls. Not a JWT.
    private final String internalSharedSecret;

    public OrderController(
            OrderService orderService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.orderService = orderService;
        this.internalSharedSecret = internalSharedSecret;
    }

    // Data hop: StripeWebhookController then OrderCreateClient then this endpoint then OrderService.create.
    // SecurityConfig permits this without JWT. Trust comes from X-Internal-Secret header.
    @PostMapping("/internal")
    public ResponseEntity<ApiResponse<ShopOrder>> createInternal(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @Valid @RequestBody OrderCreateRequest req) {
        // Reject when secret is missing, blank, or does not match app.internal.shared-secret.
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        // Webhook payload must include buyer email because there is no JWT subject.
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Email is required"));
        }
        // Persistence path for internal webhook create, including idempotent artwork guard.
        ShopOrder saved = orderService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Order received."));
    }

    // Auth confirm-email-change reassigns shop_orders.email so /orders/my stays linked.
    // SecurityConfig permits this without JWT. Trust comes from X-Internal-Secret.
    @PostMapping("/internal/reassign-email")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> reassignEmail(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @Valid @RequestBody EmailReassignRequest req) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        int updated = orderService.reassignEmail(req.getOldEmail(), req.getNewEmail());
        return ResponseEntity.ok(ApiResponse.ok(Map.of("updated", updated), "Order emails reassigned."));
    }

    // GET /orders/my. Account order list scoped to JWT email subject.
    // Roles: CUSTOMER, ADMIN, or SUPER_ADMIN (SecurityConfig). List is still email-scoped.
    @GetMapping("/my")
    public ApiResponse<List<ShopOrder>> getMine(Authentication authentication) {
        // JWT subject becomes the buyer email filter in OrderService.getMine.
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(orderService.getMine(email));
    }

    // GET /orders/my/{id}. Account detail when JWT email owns the order.
    // Path accepts SO… public code (preferred) or legacy numeric id.
    // Same roles as /my. Wrong owner becomes 404, not 403, so ids stay private.
    @GetMapping("/my/{id}")
    public ApiResponse<ShopOrder> getMineById(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(orderService.getMineByKey(email, id));
    }

    // Guest status page via email access token. No JWT. SecurityConfig permitsAll.
    // Token was minted on create and included in the confirmation email link.
    @GetMapping("/guest/{token}")
    public ApiResponse<ShopOrder> getByAccessToken(@PathVariable String token) {
        return ApiResponse.ok(orderService.getByAccessToken(token));
    }

    // GET /orders. Admin inbox. JWT role ADMIN or SUPER_ADMIN required.
    // SUPER_ADMIN: all rows. ADMIN: only rows assigned to the caller.
    @GetMapping
    public ApiResponse<List<ShopOrder>> getAll(Authentication authentication) {
        return ApiResponse.ok(orderService.getAll(authentication));
    }

    // GET /orders/{id}. Admin detail. JWT admin role required. Resolves SO… or numeric id.
    // SUPER_ADMIN: any row. ADMIN: assignee match only (unassigned → 403).
    @GetMapping("/{id}")
    public ApiResponse<ShopOrder> getById(
            @PathVariable String id,
            Authentication authentication) {
        return ApiResponse.ok(orderService.resolveForAdminView(id, authentication));
    }

    // PATCH /orders/{id}/status. Admin fulfillment update plus first-claim lock.
    // Body uses OrderStatusRequest. Status values checked again in OrderService.
    // Status change then emails the buyer with the new status and studio contact.
    @PatchMapping("/{id}/status")
    public ApiResponse<ShopOrder> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody OrderStatusRequest req,
            Authentication authentication) {
        return ApiResponse.ok(orderService.updateStatus(id, req, authentication), "Status updated.");
    }

    // POST /orders/{id}/unassign. Releases staff claim so another admin can take it.
    // Assignee or SUPER_ADMIN only. Checked again in OrderService.unassign.
    @PostMapping("/{id}/unassign")
    public ApiResponse<ShopOrder> unassign(
            @PathVariable String id,
            Authentication authentication) {
        return ApiResponse.ok(orderService.unassign(id, authentication), "Order unassigned.");
    }

    // Constant-time compare of webhook secret bytes. Blank expected secret fails closed.
    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
