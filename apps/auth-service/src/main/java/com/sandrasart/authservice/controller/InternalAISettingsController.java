package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.service.AppSettingService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// Internal, service-to-service only — never exposed externally.
// The gateway's DenyInternalPathsFilter blocks any request containing
// "/internal/" from reaching this service from outside, same pattern as
// /auth/internal/account-status.
@RestController
@RequestMapping("/auth/internal/ai-settings")
public class InternalAISettingsController {

    private final AppSettingService appSettingService;

    public InternalAISettingsController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // Returns the real (unmasked) key for other services to call OpenRouter with.
    // apiKey is null if nothing is configured — callers should treat that as
    // "AI assistance unavailable" and fall back gracefully.
    @GetMapping
    public ApiResponse<Map<String, String>> getKey() {
        String key = appSettingService.getActiveKey();
        return ApiResponse.ok(Map.of("apiKey", key == null ? "" : key));
    }
}