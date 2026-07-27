package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.AISettingsResponse;
import com.sandrasart.common.ApiResponse;
import com.sandrasart.authservice.dto.UpdateAISettingsRequest;
import com.sandrasart.authservice.service.AppSettingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

// Admin-facing Studio AI settings. View masked key, rotate OpenRouter key, toggle desk AI help.
// SecurityConfig requires ADMIN or SUPER_ADMIN JWT role. Real key never leaves Key Vault on these routes.
@RestController
@RequestMapping("/admin/settings/ai")
public class AppSettingController {

    // Masked reads and Key Vault rotates live in AppSettingService.
    private final AppSettingService appSettingService;

    // Wires AI settings business logic from Spring.
    public AppSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // GET current status. Never returns the real key, only a full mask plus enabled flag.
    @GetMapping
    public ApiResponse<AISettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedSettings());
    }

    // PATCH rotates the Key Vault key and/or updates the desk AI enable toggle in app_settings.
    @PatchMapping
    public ApiResponse<AISettingsResponse> update(@Valid @RequestBody UpdateAISettingsRequest req) {
        AISettingsResponse updated = appSettingService.updateAiSettings(req.getApiKey(), req.getEnabled());
        String message = req.getApiKey() != null && !req.getApiKey().isBlank()
                ? "AI settings updated."
                : "AI help setting updated.";
        return ApiResponse.ok(updated, message);
    }
}
