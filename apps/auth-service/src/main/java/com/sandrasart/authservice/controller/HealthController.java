package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Simple liveness endpoint, permitAll in SecurityConfig
@RestController
public class HealthController {

    // Returns UP status for auth-service probes
    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "service", "auth-service"));
    }
}
