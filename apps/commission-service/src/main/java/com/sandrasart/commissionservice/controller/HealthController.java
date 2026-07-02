package com.sandrasart.commissionservice.controller;

import com.sandrasart.commissionservice.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Health check endpoint for the commission service
@RestController
@RequestMapping("/health")
public class HealthController {

    // Returns service name and UP status
    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("service", "commission-service", "status", "UP"));
    }
}
