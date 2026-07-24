package com.sandrasart.commissionservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.commissionservice.dto.CommissionOfferRequest;
import com.sandrasart.commissionservice.dto.CommissionReplyRequest;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.payment.CheckoutResult;
import com.sandrasart.commissionservice.service.CommissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

// REST entry for commission create, offer, checkout, and admin review
@RestController
@RequestMapping("/commissions")
public class CommissionController {

    private final CommissionService commissionService;

    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    // Step 1 public create. Returns commission row plus uploadToken for image step
    @PostMapping
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req,
            Authentication authentication) {
        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getName() != null
                && !authentication.getName().isBlank()
                && !"anonymousUser".equalsIgnoreCase(authentication.getName())) {
            req.setEmail(authentication.getName());
        }
        Commission saved = commissionService.submit(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. I will be in touch soon."));
    }

    @PostMapping(path = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> uploadImages(
            @PathVariable Long id,
            @RequestHeader(value = "X-Upload-Token", required = false) String uploadToken,
            @RequestParam("images") List<MultipartFile> images) {
        commissionService.uploadImages(id, uploadToken, images);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(java.util.Map.of("id", id), "Reference images uploaded."));
    }

    @GetMapping
    public ApiResponse<PagedResponse<Commission>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(commissionService.getAll(status, page, size));
    }

    @GetMapping("/my")
    public ApiResponse<List<Commission>> getMyCommissions(Authentication authentication) {
        String email = authentication.getName();
        return ApiResponse.ok(commissionService.getMyCommissions(email));
    }

    @GetMapping("/my/{id}")
    public ApiResponse<Commission> getMyCommissionById(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(commissionService.getMyCommissionByKey(email, id));
    }

    // Customer pays the full offer amount to start the commission.
    @PostMapping("/{id}/checkout")
    public ApiResponse<CheckoutResult> checkout(
            @PathVariable String id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(
                commissionService.checkout(email, id),
                "Checkout ready.");
    }

    // Guest track page via email access token (no JWT).
    @GetMapping("/guest/{token}")
    public ApiResponse<Commission> getByAccessToken(@PathVariable String token) {
        return ApiResponse.ok(commissionService.getByAccessToken(token));
    }

    // Guest pay via email access token (no JWT).
    @PostMapping("/guest/{token}/checkout")
    public ApiResponse<CheckoutResult> checkoutByAccessToken(@PathVariable String token) {
        return ApiResponse.ok(
                commissionService.checkoutByAccessToken(token),
                "Checkout ready.");
    }

    @GetMapping("/{id}")
    public ApiResponse<Commission> getById(@PathVariable String id) {
        return ApiResponse.ok(commissionService.resolve(id));
    }

    @PostMapping("/{id}/reply")
    public ApiResponse<Commission> reply(
            @PathVariable String id,
            @Valid @RequestBody CommissionReplyRequest req) {
        return ApiResponse.ok(commissionService.reply(id, req), "Reply sent to customer.");
    }

    // Admin sends exact CAD offer. Customer must pay before In Progress.
    @PostMapping("/{id}/offer")
    public ApiResponse<Commission> sendOffer(
            @PathVariable String id,
            @Valid @RequestBody CommissionOfferRequest req) {
        return ApiResponse.ok(commissionService.sendOffer(id, req), "Offer sent to customer.");
    }

    // Decline only. Accept was replaced by offer + payment.
    @PatchMapping("/{id}/status")
    public ApiResponse<Commission> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody CommissionStatusRequest req) {
        return ApiResponse.ok(commissionService.updateStatus(id, req), "Status updated.");
    }
}
