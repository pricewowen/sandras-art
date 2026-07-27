package com.sandrasart.artworkservice.controller;

import com.sandrasart.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Liveness endpoint for gateway probes and local smoke checks.
// SecurityConfig permits GET /health without a JWT.
@RestController
@RequestMapping("/health")
public class HealthController {

    // Returns service status information for health monitoring.
    // Does not touch DB, blob storage, or Stripe.
    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of(
                "status", "UP",
                "service", "artwork-service"
        ));
    }
}
