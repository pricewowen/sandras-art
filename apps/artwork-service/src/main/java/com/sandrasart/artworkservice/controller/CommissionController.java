package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.dto.CommissionRequest;
import com.sandrasart.artworkservice.entity.Commission;
import com.sandrasart.artworkservice.service.CommissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/commissions")
// REST controller for submitting and listing commission requests
public class CommissionController {

    private final CommissionService commissionService;

    // Injects the commission service
    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    @PostMapping
    // Accepts a new commission request and saves it, returning 201 on success
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req) {
        Commission saved = commissionService.submit(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. Sandra will be in touch soon."));
    }

    @GetMapping
    // Returns all commission requests (admin-protected)
    public ApiResponse<List<Commission>> getAll() {
        return ApiResponse.ok(commissionService.getAll());
    }
}
