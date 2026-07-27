package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.InstagramSettingsResponse;
import com.sandrasart.authservice.dto.UpdateInstagramSettingsRequest;
import com.sandrasart.authservice.service.AppSettingService;
import com.sandrasart.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// Admin Studio Instagram settings. Token status, rotate paste, and Meta extend.
// SecurityConfig requires ADMIN or SUPER_ADMIN. Real token never returned on these desk routes.
@RestController
@RequestMapping("/admin/settings/instagram")
public class InstagramSettingController {

    // Masked reads, Key Vault rotates, and Meta extend live in AppSettingService.
    private final AppSettingService appSettingService;

    // Wires Instagram settings business logic from Spring.
    public InstagramSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    // GET configured flag, mask, source, expiry, and refreshRecommended for the desk UI.
    @GetMapping
    public ApiResponse<InstagramSettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedInstagramSettings());
    }

    // PATCH stores a freshly pasted long-lived token in Key Vault. Expiry stays null until Extend.
    @PatchMapping
    public ApiResponse<InstagramSettingsResponse> rotate(@Valid @RequestBody UpdateInstagramSettingsRequest req) {
        return ApiResponse.ok(
                appSettingService.rotateInstagramToken(req.getAccessToken()),
                "Instagram access token updated.");
    }

    // Calls Meta refresh_access_token, then stores the returned long-lived token and expiry.
    @PostMapping("/extend")
    public ApiResponse<InstagramSettingsResponse> extend() {
        return ApiResponse.ok(
                appSettingService.extendInstagramToken(),
                "Instagram access token extended.");
    }
}
