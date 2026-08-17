package com.sandrasart.commissionservice.controller;

import com.sandrasart.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Liveness probe for load balancers. Docker Compose only healthchecks Postgres, not this service.
// Open in SecurityConfig so probes need no JWT.
@RestController
@RequestMapping("/health")
public class HealthController {

    // Returns a tiny UP payload. No DB or blob hop.
    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("service", "commission-service", "status", "UP"));
    }
}
