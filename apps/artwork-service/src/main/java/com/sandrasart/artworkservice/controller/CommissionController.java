package com.sandrasart.artworkservice.controller;

import com.sandrasart.artworkservice.dto.ApiResponse;
import com.sandrasart.artworkservice.dto.CommissionRequest;
import com.sandrasart.artworkservice.entity.Commission;
import com.sandrasart.artworkservice.repository.CommissionRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/commissions")
public class CommissionController {

    private final CommissionRepository commissionRepository;

    public CommissionController(CommissionRepository commissionRepository) {
        this.commissionRepository = commissionRepository;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Commission>> submit(
            @Valid @RequestBody CommissionRequest req) {
        Commission c = new Commission();
        c.setCustomerId(req.getCustomerId());
        c.setDescription(req.getDescription());
        c.setMedium(req.getMedium());
        c.setDimensions(req.getDimensions());
        c.setBudgetRange(req.getBudgetRange());
        c.setTimeline(req.getTimeline());
        Commission saved = commissionRepository.save(c);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(saved, "Commission request submitted. Sandra will be in touch soon."));
    }

    @GetMapping
    public ApiResponse<List<Commission>> getAll() {
        return ApiResponse.ok(commissionRepository.findAll());
    }
}
