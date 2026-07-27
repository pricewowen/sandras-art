package com.sandrasart.orderservice.controller;

import com.sandrasart.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Liveness probe for order-service.
// SecurityConfig permits /health without JWT for load balancer and smoke checks.
@RestController
@RequestMapping("/health")
public class HealthController {

    // Tiny UP payload. No database, blob, Stripe, or email hop.
    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("service", "order-service", "status", "UP"));
    }
}
