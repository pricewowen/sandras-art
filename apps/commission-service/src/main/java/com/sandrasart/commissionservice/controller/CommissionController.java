package com.sandrasart.commissionservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.commissionservice.dto.CommissionOfferRequest;
import com.sandrasart.commissionservice.dto.CommissionReopenRequest;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.EmailReassignRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.payment.CheckoutResult;
import com.sandrasart.commissionservice.service.CommissionService;
import com.sandrasart.security.SecurityRoles;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;

// REST entry for commission create, offer, decline, reopen, checkout, and admin review.
// Public create, guest track, image upload, and webhook stay open in SecurityConfig.
@RestController
@RequestMapping("/commissions")
public class CommissionController {

    // Business rules and email or blob hops live in the service, not here.
    private final CommissionService commissionService;
    // Shared secret for auth-service email-change fan-out. Not a JWT.
    private final String internalSharedSecret;

    public CommissionController(
            CommissionService commissionService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.commissionService = commissionService;
        this.internalSharedSecret = internalSharedSecret;
    }

    // Auth confirm-email-change reassigns commission_requests.email so /commissions/my stays linked.
    // SecurityConfig permits this without JWT. Trust comes from X-Internal-Secret.
    @PostMapping("/internal/reassign-email")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> reassignEmail(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret,
            @Valid @RequestBody EmailReassignRequest req) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        int updated = commissionService.reassignEmail(req.getOldEmail(), req.getNewEmail());
        return ResponseEntity.ok(ApiResponse.ok(Map.of("updated", updated), "Commission emails reassigned."));
    }

    // Public create. Returns commission row plus uploadToken for the image upload that follows.
    // Guests and customers may submit. Staff JWTs are rejected (dual-account pattern).
    @PostMapping
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req,
            Authentication authentication) {
        // Staff accounts commission with a separate customer login, not their admin JWT.
        if (SecurityRoles.isStaff(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(
                            "Staff accounts cannot submit commission requests. Use a customer account."));
        }
        // Logged-in customers always use JWT subject as email so history stays consistent.
        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getName() != null
                && !authentication.getName().isBlank()
                && !"anonymousUser".equalsIgnoreCase(authentication.getName())) {
            req.setEmail(authentication.getName());
        }
        // Goes to CommissionService.submit, then DB insert, then Gmail notify soft-fail.
        Commission saved = commissionService.submit(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. I will be in touch soon."));
    }

    // Reference image upload after create. X-Upload-Token proves create ownership without JWT.
    @PostMapping(
            path = "/{id}/images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> uploadImages(
            @PathVariable Long id,
            @RequestHeader(value = "X-Upload-Token", required = false) String uploadToken,
            @RequestParam("images") List<MultipartFile> images) {
        // Token was minted on submit and returned once. Images go to Azure then commission_images rows.
        commissionService.uploadImages(id, uploadToken, images);
        // Not XSS: JSON only (produces + Content-Type). Path id is a Long; message is a fixed literal.
        return ResponseEntity.status(HttpStatus.CREATED)
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.ok(java.util.Map.of("id", id), "Reference images uploaded."));
    }

    // Admin inbox. Optional status filter, newest first paging.
    // SUPER_ADMIN: all rows. ADMIN: only rows assigned to the caller.
    @GetMapping
    public ApiResponse<PagedResponse<Commission>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        return ApiResponse.ok(commissionService.getAll(status, page, size, authentication));
    }

    // /my roles: CUSTOMER, ADMIN, and SUPER_ADMIN. Filters by JWT email, not by role.
    // Staff can open their own customer-owned rows when they also commissioned as themselves.
    @GetMapping("/my")
    public ApiResponse<List<Commission>> getMyCommissions(Authentication authentication) {
        String email = authentication.getName();
        return ApiResponse.ok(commissionService.getMyCommissions(email));
    }

    // Same /my roles as the list. Missing or wrong owner becomes 404 (no leak).
    @GetMapping("/my/{id}")
    public ApiResponse<Commission> getMyCommissionById(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(commissionService.getMyCommissionByKey(email, id));
    }

    // Checkout hop for JWT owners. Pays the full offer, then Stripe returns checkoutUrl.
    // Same roles as /my. Guest pay uses /guest/{token}/checkout instead.
    // CommissionService builds PaymentRequest, then PaymentPort creates the Stripe session.
    // Paid status comes from CommissionStripeWebhookController after checkout completes.
    @PostMapping("/{id}/checkout")
    public ApiResponse<CheckoutResult> checkout(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(
                commissionService.checkout(email, id),
                "Checkout ready.");
    }

    // Guest track page via email access token (no JWT). Token is minted on create and offer.
    @GetMapping("/guest/{token}")
    public ApiResponse<Commission> getByAccessToken(@PathVariable String token) {
        return ApiResponse.ok(commissionService.getByAccessToken(token));
    }

    // Guest checkout hop via email access token (no JWT). Same Stripe path as JWT checkout.
    // Goes to checkoutByAccessToken, then shared checkoutCommission, then PaymentPort.
    @PostMapping("/guest/{token}/checkout")
    public ApiResponse<CheckoutResult> checkoutByAccessToken(@PathVariable String token) {
        return ApiResponse.ok(
                commissionService.checkoutByAccessToken(token),
                "Checkout ready.");
    }

    // Admin detail by public code or legacy numeric id.
    // Claimed rows: assignee or SUPER_ADMIN only (403 otherwise).
    @GetMapping("/{id}")
    public ApiResponse<Commission> getById(
            @PathVariable String id,
            Authentication authentication) {
        return ApiResponse.ok(commissionService.resolveForAdminView(id, authentication));
    }

    // Offer hop. Admin sends exact CAD offer. Customer must pay before In Progress.
    // First offer claims the request when admin names are present.
    @PostMapping("/{id}/offer")
    public ApiResponse<Commission> sendOffer(
            @PathVariable String id,
            @Valid @RequestBody CommissionOfferRequest req,
            Authentication authentication) {
        return ApiResponse.ok(commissionService.sendOffer(id, req, authentication), "Offer sent to customer.");
    }

    // Decline hop only. Accept was replaced by offer plus payment.
    @PatchMapping("/{id}/status")
    public ApiResponse<Commission> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody CommissionStatusRequest req,
            Authentication authentication) {
        return ApiResponse.ok(commissionService.updateStatus(id, req, authentication), "Status updated.");
    }

    // Reopen hop. Closed returns to New, or Awaiting Payment when an unpaid offer remains.
    @PostMapping("/{id}/reopen")
    public ApiResponse<Commission> reopen(
            @PathVariable String id,
            @Valid @RequestBody(required = false) CommissionReopenRequest req,
            Authentication authentication) {
        CommissionReopenRequest body = req != null ? req : new CommissionReopenRequest();
        return ApiResponse.ok(
                commissionService.reopen(id, authentication, body.getAdminFirstName(), body.getAdminLastName()),
                "Request reopened.");
    }

    // Release claim so another admin can take the request.
    @PostMapping("/{id}/unassign")
    public ApiResponse<Commission> unassign(
            @PathVariable String id,
            Authentication authentication) {
        return ApiResponse.ok(commissionService.unassign(id, authentication), "Request unassigned.");
    }

    // Constant-time compare of peer secret bytes. Blank expected secret fails closed.
    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
