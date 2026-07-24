package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.UpdateAISettingsRequest;
import com.sandrasart.authservice.service.AppSettingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

// Admin-facing settings card — view (masked) and rotate the OpenRouter API key.
// Requires ADMIN or SUPER_ADMIN JWT role via gateway.
@RestController
@RequestMapping("/admin/settings/ai")
public class AppSettingController {

    private final AppSettingService appSettingService;

    public AppSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // GET current status — never returns the real key, only masked last 4 chars
    @GetMapping
    public ApiResponse<AISettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedSettings());
    }

    // PATCH rotates the key — DB value takes over from the env var going forward
    @PatchMapping
    public ApiResponse<AISettingsResponse> rotate(@Valid @RequestBody UpdateAISettingsRequest req) {
        return ApiResponse.ok(
                appSettingService.rotateKey(req.getApiKey()),
                "OpenRouter API key updated."
        );
    }
}