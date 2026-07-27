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
import java.util.Map;

// Internal peer endpoint for Next.js homepage Instagram fetch.
// Gateway blocks /internal/; callers must send X-Internal-Secret.
@RestController
@RequestMapping("/auth/internal/instagram-settings")
public class InternalInstagramSettingsController {

    private final AppSettingService appSettingService;
    private final String internalSharedSecret;

    public InternalInstagramSettingsController(
            AppSettingService appSettingService,
            @Value("${app.internal.shared-secret:}") String internalSharedSecret) {
        this.appSettingService = appSettingService;
        this.internalSharedSecret = internalSharedSecret == null ? "" : internalSharedSecret;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, String>>> getToken(
            @RequestHeader(value = "X-Internal-Secret", required = false) String secret) {
        if (!secretsMatch(secret, internalSharedSecret)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }
        String token = appSettingService.getActiveInstagramToken();
        return ResponseEntity.ok(ApiResponse.ok(Map.of("accessToken", token == null ? "" : token)));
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
