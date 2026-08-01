package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.common.ApiResponse;
import com.sandrasart.authservice.dto.UpdateAISettingsRequest;
import com.sandrasart.authservice.service.AppSettingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

// Admin-facing Studio AI settings. View status and rotate OpenRouter key (SUPER_ADMIN on PATCH).
// SecurityConfig: GET any desk admin; PATCH SUPER_ADMIN. Real key never leaves Key Vault on these routes.
@RestController
@RequestMapping("/admin/settings/ai")
public class AppSettingController {

    private final AppSettingService appSettingService;

    public AppSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // GET current status. Never returns the real key.
    @GetMapping
    public ApiResponse<AISettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedSettings());
    }

    // PATCH rotates the Key Vault OpenRouter key. SUPER_ADMIN only.
    @PatchMapping
    public ApiResponse<AISettingsResponse> update(@Valid @RequestBody UpdateAISettingsRequest req) {
        AISettingsResponse updated = appSettingService.updateAiSettings(req.getApiKey());
        return ApiResponse.ok(updated, "AI key updated.");
    }
}
