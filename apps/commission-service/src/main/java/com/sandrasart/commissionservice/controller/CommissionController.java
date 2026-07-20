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

// REST controller for commission submission and admin review flow
@RestController
@RequestMapping("/commissions")
public class CommissionController {

    private final CommissionService commissionService;

    // Injects the commission service
    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    // Public endpoint — accepts commission form submission
    @PostMapping
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req) {
        Commission saved = commissionService.submit(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. Sandra will be in touch soon."));
    }

    // Public endpoint — upload reference photos after submit (no watermark)
    @PostMapping(path = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Commission>> uploadImages(
            @PathVariable Long id,
            @RequestParam("images") List<MultipartFile> images) {
        Commission updated = commissionService.uploadImages(id, images);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(updated, "Reference images uploaded."));
    }

    // Protected endpoint — returns paginated commissions, optionally filtered by status (ADMIN JWT required)
    @GetMapping
    public ApiResponse<PagedResponse<Commission>> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(commissionService.getAll(status, page, size));
    }

    // Customer endpoint — returns all commissions for the authenticated customer (CUSTOMER JWT required)
    @GetMapping("/my")
    public ApiResponse<List<Commission>> getMyCommissions(Authentication authentication) {
        String email = authentication.getName();
        return ApiResponse.ok(commissionService.getMyCommissions(email));
    }

    // Protected endpoint — fetch single commission; transitions New -> In Progress on first open (ADMIN JWT required)
    @GetMapping("/{id}")
    public ApiResponse<Commission> getById(@PathVariable Long id) {
        return ApiResponse.ok(commissionService.getById(id));
    }

    // Protected endpoint — persist admin reply and email customer (ADMIN JWT required)
    @PostMapping("/{id}/reply")
    public ApiResponse<Commission> reply(
            @PathVariable Long id,
            @Valid @RequestBody CommissionReplyRequest req) {
        return ApiResponse.ok(commissionService.reply(id, req), "Reply sent to customer.");
    }

    // Protected endpoint — Accept -> Accepted or Reject -> Closed (ADMIN JWT required)
    @PatchMapping("/{id}/status")
    public ApiResponse<Commission> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody CommissionStatusRequest req) {
        return ApiResponse.ok(commissionService.updateStatus(id, req), "Status updated.");
    }
}
