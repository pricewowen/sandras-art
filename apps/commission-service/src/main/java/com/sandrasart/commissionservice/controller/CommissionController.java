package com.sandrasart.commissionservice.controller;

import com.sandrasart.commissionservice.dto.ApiResponse;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.service.CommissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// REST controller for commission submission and admin listing
@RestController
@RequestMapping("/commissions")
public class CommissionController {

    private final CommissionService commissionService;

    // Injects the commission service
    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    // Public endpoint — accepts commission form submission and persists all wireframe fields
    @PostMapping
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req) {
        Commission saved = commissionService.submit(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. Sandra will be in touch soon."));
    }

    // Protected endpoint — returns all commissions for admin review (requires JWT)
    @GetMapping
    public ApiResponse<List<Commission>> getAll() {
        return ApiResponse.ok(commissionService.getAll());
    }
}
