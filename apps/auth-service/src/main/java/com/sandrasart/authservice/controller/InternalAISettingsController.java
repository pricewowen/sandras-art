package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.service.AppSettingService;
import com.sandrasart.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;

// Internal, service-to-service only — never exposed externally.
// Gateway DenyInternalPathsFilter blocks /internal/ from outside.
// Guarded by X-Internal-Secret like account-status.
@RestController
@RequestMapping("/auth/internal/ai-settings")
public class InternalAISettingsController {

    private final AppSettingService appSettingService;
    private final String internalSharedSecret;

    public InternalAISettingsController(
            AppSettingService appSettingService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.appSettingService = appSettingService;
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
    }

    // Returns OpenRouter key + desk AI enabled flag for artwork/commission AI clients.
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getKey(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        String key = appSettingService.getActiveKey();
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("apiKey", key == null ? "" : key);
        data.put("enabled", appSettingService.isAiAssistanceEnabled());
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    private static boolean secretsMatch(String provided, String expected) {
        if (expected == null || expected.isBlank() || provided == null) {
            return false;
        }
        byte[] a = provided.getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}
