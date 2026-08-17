package com.sandrasart.authservice.controller;

import com.sandrasart.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Simple liveness endpoint for probes. Gateway /api/v1/health goes to artwork-service, not here.
// PermitAll in SecurityConfig so no JWT is required.
// Does not check the database. Use deeper readiness elsewhere if needed.
@RestController
public class HealthController {

    // Returns UP status and service name for auth-service on port 8083.
    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "service", "auth-service"));
    }
}
