package com.sandrasart.orderservice.controller;

import com.sandrasart.orderservice.dto.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

// Health check endpoint for the order service
// SecurityConfig permits /health without JWT for load balancer probes
@RestController
@RequestMapping("/health")
public class HealthController {

    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("service", "order-service", "status", "UP"));
    }
}
