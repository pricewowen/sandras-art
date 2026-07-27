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

// Admin Studio settings — Instagram Graph token status, rotate, and Meta extend.
@RestController
@RequestMapping("/admin/settings/instagram")
public class InstagramSettingController {

    private final AppSettingService appSettingService;

    public InstagramSettingController(AppSettingService appSettingService) {
        this.appSettingService = appSettingService;
    }

    @GetMapping
    public ApiResponse<InstagramSettingsResponse> get() {
        return ApiResponse.ok(appSettingService.getMaskedInstagramSettings());
    }

    @PatchMapping
    public ApiResponse<InstagramSettingsResponse> rotate(@Valid @RequestBody UpdateInstagramSettingsRequest req) {
        return ApiResponse.ok(
                appSettingService.rotateInstagramToken(req.getAccessToken()),
                "Instagram access token updated.");
    }

    // Calls Meta refresh_access_token and stores the returned long-lived token + expiry.
    @PostMapping("/extend")
    public ApiResponse<InstagramSettingsResponse> extend() {
        return ApiResponse.ok(
                appSettingService.extendInstagramToken(),
                "Instagram access token extended.");
    }
}
