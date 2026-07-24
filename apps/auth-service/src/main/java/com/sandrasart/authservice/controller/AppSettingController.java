package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.common.ApiResponse;
import com.sandrasart.authservice.dto.UpdateAISettingsRequest;
import com.sandrasart.authservice.service.AppSettingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

// Admin-facing settings — view (masked), rotate OpenRouter key, and toggle desk AI help.
// Requires ADMIN or SUPER_ADMIN JWT role via gateway.
@RestController
@RequestMapping("/admin/settings/ai")
public class AppSettingController {

    private final AppSettingService appSettingService;

    public AppSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // GET current status — never returns the real key, only a full mask + enabled flag
    @GetMapping
    public ApiResponse<AISettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedSettings());
    }

    // PATCH rotates the key and/or updates the desk AI enable toggle
    @PatchMapping
    public ApiResponse<AISettingsResponse> update(@Valid @RequestBody UpdateAISettingsRequest req) {
        AISettingsResponse updated = appSettingService.updateAiSettings(req.getApiKey(), req.getEnabled());
        String message = req.getApiKey() != null && !req.getApiKey().isBlank()
                ? "AI settings updated."
                : "AI help setting updated.";
        return ApiResponse.ok(updated, message);
    }
}
