package com.sandrasart.commissionservice.controller;

import com.sandrasart.commissionservice.dto.ApiResponse;
import com.sandrasart.commissionservice.dto.CommissionReplyRequest;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.service.CommissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

// REST entry for commission create, token upload, admin reply, and status changes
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
        // Signed in customers must use their JWT email so /my history stays consistent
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

    // Step 2 public image upload. Requires uploadToken from create response
    // Header X-Upload-Token preferred. Query uploadToken is fallback for simple forms
    // No watermark on reference photos. Response returns id only to avoid PII leak
    @PostMapping(path = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<java.util.Map<String, Object>>> uploadImages(
            @PathVariable Long id,
            @RequestHeader(value = "X-Upload-Token", required = false) String uploadToken,
            @RequestParam(value = "uploadToken", required = false) String uploadTokenParam,
            @RequestParam("images") List<MultipartFile> images) {
        String token = uploadToken != null && !uploadToken.isBlank() ? uploadToken : uploadTokenParam;
        commissionService.uploadImages(id, token, images);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(java.util.Map.of("id", id), "Reference images uploaded."));
    }

    // Admin list with optional status filter. Requires ADMIN JWT
    @GetMapping
    public ApiResponse<PagedResponse<Commission>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(commissionService.getAll(status, page, size));
    }

    // Customer history by JWT email. Requires CUSTOMER or ADMIN JWT
    @GetMapping("/my")
    public ApiResponse<List<Commission>> getMyCommissions(Authentication authentication) {
        String email = authentication.getName();
        return ApiResponse.ok(commissionService.getMyCommissions(email));
    }

    // Customer detail when JWT email owns the commission
    @GetMapping("/my/{id}")
    public ApiResponse<Commission> getMyCommissionById(
            @PathVariable Long id,
            Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ApiResponse.ok(commissionService.getMyCommissionById(email, id));
    }

    // Admin detail read. Status stays New until reply so upload window stays open
    @GetMapping("/{id}")
    public ApiResponse<Commission> getById(@PathVariable Long id) {
        return ApiResponse.ok(commissionService.getById(id));
    }

    // Admin reply hop. Saves message, sets In Progress, emails customer
    @PostMapping("/{id}/reply")
    public ApiResponse<Commission> reply(
            @PathVariable Long id,
            @Valid @RequestBody CommissionReplyRequest req) {
        return ApiResponse.ok(commissionService.reply(id, req), "Reply sent to customer.");
    }

    // Admin status update. Accept becomes Accepted or Reject becomes Closed, with one customer email.
    @PatchMapping("/{id}/status")
    public ApiResponse<Commission> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody CommissionStatusRequest req) {
        return ApiResponse.ok(commissionService.updateStatus(id, req), "Status updated.");
    }
}
